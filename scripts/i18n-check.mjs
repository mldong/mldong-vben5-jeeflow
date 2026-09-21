#!/usr/bin/env node
/* i18n 门禁：语言包中英对称 + 占位符一致 + $t 静态键引用完整性。
   退出码 0=通过 / 1=阻塞；"键未被引用"只警告，不拦提交。 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');

const PACK_GROUPS = [
  ['app', 'apps/web-antd/src/locales/langs'],
  ['core', 'packages/locales/src/langs'],
];

// 组件层（packages/**）模板里同样能裸用 $t（globalInjection），必须一起扫，
// 否则漏译只会在使用处炸、门禁看不见
const USAGE_ROOTS = ['apps/web-antd/src', 'packages'];
// packages/@core 的 $t 是 useSimpleLocale 自带的独立小词典（@core 分层不允许依赖
// @vben/locales），键在那边成对定义，拿到这里查必然假阳性
const SKIP_USAGE = /^(packages\/@core\/|node_modules\/|dist\/|\.qoder\/|\.turbo\/)/;
const SKIP_DIR = /(node_modules|dist|\.qoder|\.turbo)/;

const rel = (p) => relative(ROOT, p).replaceAll('\\', '/');

function flatKeys(dir) {
  const out = new Map();
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const ns = f.replace(/\.json$/, '');
    const walk = (o, prefix) => {
      for (const [k, v] of Object.entries(o)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object') walk(v, key);
        else out.set(key, v);
      }
    };
    walk(JSON.parse(readFileSync(join(dir, f), 'utf8')), ns);
  }
  return out;
}

// 占位符名集合：取每个 {…} 的首段；`{'{'}` 这类转义字面花括号不算占位符
function placeholders(s) {
  const names = new Set();
  for (const m of String(s).matchAll(/\{([^{}]*)\}/g)) {
    const head = m[1].split(',')[0].trim();
    if (!head || /^['{}\\]+$/.test(head)) continue;
    names.add(head);
  }
  return [...names].sort().join(',');
}

const errors = [];
const warnings = [];

/** 1-2. 中英对称 + 占位符一致 */
for (const [label, base] of PACK_GROUPS) {
  const zh = flatKeys(join(ROOT, base, 'zh-CN'));
  const en = flatKeys(join(ROOT, base, 'en-US'));
  const onlyZh = [...zh.keys()].filter((k) => !en.has(k));
  const onlyEn = [...en.keys()].filter((k) => !zh.has(k));
  for (const k of onlyZh) errors.push(`[${label}] 只有 zh 有该键：${k} = ${JSON.stringify(zh.get(k))}`);
  for (const k of onlyEn) errors.push(`[${label}] 只有 en 有该键：${k} = ${JSON.stringify(en.get(k))}`);
  for (const [k, zv] of zh) {
    if (!en.has(k)) continue;
    const a = placeholders(zv);
    const b = placeholders(en.get(k));
    if (a !== b)
      errors.push(`[${label}] 占位符不一致 ${k}: zh({${a}}) vs en({${b}})`);
  }
  console.log(`${label}: zh=${zh.size} en=${en.size}`);
}

/** 3. $t('key') 静态引用完整性 */
const usages = new Map();
function walkSrc(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (SKIP_DIR.test(name) && statSync(p).isDirectory()) continue;
    if (SKIP_USAGE.test(rel(p))) continue;
    const st = statSync(p);
    if (st.isDirectory()) walkSrc(p);
    else if (/\.(vue|ts|tsx)$/.test(name)) {
      const text = readFileSync(p, 'utf8');
      // oxfmt 会把长调用折行，$t( 与键之间可能跨行；单/双引号都要认，否则换个引号就绕过门禁
      for (const m of text.matchAll(/\$t\(\s*(['"])([^'"]+)\1/g)) {
        const line = text.slice(0, m.index).split('\n').length;
        if (!usages.has(m[2])) usages.set(m[2], new Set());
        usages.get(m[2]).add(`${rel(p)}:${line}`);
      }
    }
  }
}
for (const r of USAGE_ROOTS) walkSrc(join(ROOT, r));

const packs = PACK_GROUPS.map(([label, base]) => [
  label,
  flatKeys(join(ROOT, base, 'zh-CN')),
  flatKeys(join(ROOT, base, 'en-US')),
]);
const lookup = (k) => {
  for (const [label, zh, en] of packs) if (zh.has(k) || en.has(k)) return { label, zh: zh.has(k), en: en.has(k) };
  return null;
};

let checked = 0;
for (const k of [...usages.keys()].sort()) {
  const hit = lookup(k);
  if (!hit) {
    errors.push(`键不存在于任何语言包：${k}  ← ${[...usages.get(k)].slice(0, 3).join(', ')}`);
    continue;
  }
  // 核心包键在 app 包被深合并覆盖时允许只在 app 出现，反之不成立
  if (hit.label === 'core' && hit.zh && hit.en) continue;
  checked++;
  if (!hit.zh) errors.push(`缺失 zh：${k}  ← ${[...usages.get(k)].slice(0, 3).join(', ')}`);
  if (!hit.en) errors.push(`缺失 en：${k}  ← ${[...usages.get(k)].slice(0, 3).join(', ')}`);
}
console.log(`$t() 静态键: ${usages.size}（参与对称校验 ${checked}）`);

/** 4. 死键：只警告 */
const appZh = packs[0][1];
const unused = [...appZh.keys()].filter((k) => !usages.has(k)).sort();
for (const k of unused) warnings.push(`语言包中未被静态引用：${k}`);

for (const w of warnings) console.log(`  warn  ${w}`);
for (const e of errors) console.error(`  FAIL  ${e}`);
console.log(
  errors.length === 0
    ? `\ni18n-check 通过（警告 ${warnings.length} 条）`
    : `\ni18n-check 失败：${errors.length} 项阻塞`,
);
process.exit(errors.length ? 1 : 0);
