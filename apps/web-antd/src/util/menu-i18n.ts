import { SUPPORT_LANGUAGES } from '@vben/constants';

/**
 * 菜单名国际化（ext.i18n 约定）工具
 *
 * - 路由同步：buildI18nMap 为每个支持语言填充 ext.i18n.<lang> 文本
 * - 读取侧：applyMenuI18n 在 /menu/all 回包上按当前语言选 meta.i18n[lang] 作为显示 title
 *
 * 注意：不用 i18n.global.t(key, lang)——core i18n 为懒加载（packages/locales/src/i18n.ts
 * 只加载激活语言包），同步时刻非激活语言的 messages 不在 i18n 实例里；
 * 这里 eager import 应用语言包做确定性深查。菜单 title 命名空间（page.* / demos.*）
 * 全在应用层 langs/ 目录，无需深入 core 包。
 */

type LangValue = (typeof SUPPORT_LANGUAGES)[number]['value'];

const langModules = import.meta.glob('../locales/langs/**/*.json', {
  eager: true,
});

/** 每个语言的合并语言包（key = 文件名命名空间，与 vben i18n 挂载方式一致：
 * page.json → packs['page']，sys.json → packs['sys']） */
const packs: Partial<Record<LangValue, Record<string, any>>> = {};
for (const [path, mod] of Object.entries(langModules)) {
  const match = path.match(/langs\/([^/]+)\/([^/]+)\.json$/);
  if (!match) continue;
  const rawLang = match[1];
  const namespace = match[2];
  if (!rawLang || !namespace) continue;
  const lang = rawLang as LangValue;
  const body = (mod as { default?: any })?.default;
  if (!body || typeof body !== 'object') continue;
  const langMap = packs[lang] ?? {};
  const existing = langMap[namespace];
  if (existing && typeof existing === 'object') {
    Object.assign(existing, body);
  } else {
    langMap[namespace] = body;
  }
  packs[lang] = langMap;
}

/** 支持语言列表（与右上角语言下拉同源：SUPPORT_LANGUAGES） */
export function getSupportedLangs(): LangValue[] {
  return SUPPORT_LANGUAGES.map((item) => item.value);
}

/** 点号路径深查（'page.wf.processDesign' → packs['page']['wf']['processDesign']） */
function lookup(
  map: Record<string, any> | undefined,
  key: string,
): string | undefined {
  if (!map) return undefined;
  let cur: any = map;
  for (const part of key.split('.')) {
    if (cur === null || cur === undefined || typeof cur !== 'object') {
      return undefined;
    }
    cur = cur[part];
  }
  return typeof cur === 'string' ? cur : undefined;
}

export interface BuildI18nResult {
  /** 每语言显示文本（含兜底） */
  map: Partial<Record<string, string>>;
  /** 缺失记录：该语言查不到、但中文能查到（说明是 key 且该语言漏译） */
  missing: { key: string; lang: string }[];
}

/**
 * 把一个菜单名（i18n key 或字面量）解析为各语言显示文本。
 * 兜底链（每语言）：本语言 → 中文 → 原串。
 * missing 只记录"中文能解析、该语言查不到"的情况（真正的漏译）；
 * 原串在中文包也查不到时视为字面量（数据），不报缺失。
 */
export function buildI18nMap(src: string | undefined): BuildI18nResult {
  const map: Partial<Record<string, string>> = {};
  const missing: { key: string; lang: string }[] = [];
  if (!src) {
    return { map, missing };
  }
  const zhHit = lookup(packs['zh-CN'], src);
  for (const { value: lang } of SUPPORT_LANGUAGES) {
    const hit = lookup(packs[lang], src);
    if (hit) {
      map[lang] = hit;
    } else if (zhHit && lang !== 'zh-CN') {
      map[lang] = zhHit;
      missing.push({ key: src, lang });
    } else {
      map[lang] = src;
    }
  }
  return { map, missing };
}

/**
 * 读取侧 transform：meta.i18n[当前语言] 存在则替换 meta.title（显式多语言优先），
 * 否则保持原 title（key 由 vben 渲染时 $t 解析 / 中文字面量原样）。
 * 在 access.ts 的 fetchMenuListAsync 回包上调用；切语言硬刷新后以新语言重跑。
 * 泛型透传：元素类型原样返回（对路由类型透明，不改 fetchMenuListAsync 的返回类型）。
 */
export function applyMenuI18n<T extends { children?: any; meta?: any }>(
  menus: null | T[] | undefined,
  locale: string,
): T[] {
  if (!Array.isArray(menus)) {
    return [];
  }
  const walk = (nodes: T[]) => {
    for (const node of nodes) {
      const meta = node.meta;
      const i18n = meta?.i18n;
      const text = i18n?.[locale];
      if (meta && typeof text === 'string' && text.length > 0) {
        meta.title = text;
      }
      if (Array.isArray(node.children)) {
        walk(node.children);
      }
    }
  };
  walk(menus);
  return menus;
}
