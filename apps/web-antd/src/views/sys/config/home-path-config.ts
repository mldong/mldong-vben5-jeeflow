export interface HomePathRuleModel {
  depts: string[];
  homePath: string;
  name: string;
  posts: string[];
  roles: string[];
  users: string[];
}

export interface HomePathConfigModel {
  defaultHomePath: string;
  rules: HomePathRuleModel[];
}

export type HomePathConfigValidationError =
  | { field: string; index: number; type: 'listInvalid' }
  | { index: number; type: 'homePathInvalid' }
  | { index: number; type: 'ruleInvalid' }
  | { index: number; type: 'selectorRequired' }
  | { type: 'defaultHomePathInvalid' }
  | { type: 'jsonInvalid' }
  | { type: 'objectRequired' }
  | { type: 'rulesArrayInvalid' };

export const HOME_PATH_SELECTOR_FIELDS = [
  'users',
  'posts',
  'depts',
  'roles',
] as const;

export type HomePathSelectorField = (typeof HOME_PATH_SELECTOR_FIELDS)[number];

export function isValidHomePath(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const path = value.trim();
  if (!path || path.length > 255) {
    return false;
  }
  if (!path.startsWith('/') || path.startsWith('//')) {
    return false;
  }
  return !/[\s\\]/.test(path);
}

export function createDefaultHomePathConfig(): HomePathConfigModel {
  return {
    defaultHomePath: '',
    rules: [],
  };
}

export function createHomePathRule(): HomePathRuleModel {
  return {
    name: '',
    homePath: '',
    users: [],
    posts: [],
    depts: [],
    roles: [],
  };
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** 规则层级：1 用户 > 2 岗位 > 3 部门 > 4 角色；无选择器返回 0 */
export function getHomePathRuleTier(
  rule: HomePathRuleModel,
): 0 | 1 | 2 | 3 | 4 {
  if (cleanStringList(rule.users).length > 0) {
    return 1;
  }
  if (cleanStringList(rule.posts).length > 0) {
    return 2;
  }
  if (cleanStringList(rule.depts).length > 0) {
    return 3;
  }
  if (cleanStringList(rule.roles).length > 0) {
    return 4;
  }
  return 0;
}

function normalizeRule(rule: HomePathRuleModel): HomePathRuleModel {
  return {
    name: String(rule.name ?? '').trim(),
    homePath: String(rule.homePath ?? '').trim(),
    users: cleanStringList(rule.users),
    posts: cleanStringList(rule.posts),
    depts: cleanStringList(rule.depts),
    roles: cleanStringList(rule.roles),
  };
}

export function parseHomePathConfigModel(raw?: string): HomePathConfigModel {
  const model = createDefaultHomePathConfig();
  if (!raw || !raw.trim()) {
    return model;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return model;
  }
  if (!isPlainObject(parsed)) {
    return model;
  }
  if (typeof parsed.defaultHomePath === 'string') {
    model.defaultHomePath = parsed.defaultHomePath.trim();
  }
  if (Array.isArray(parsed.rules)) {
    model.rules = parsed.rules
      .filter((item: unknown): item is Record<string, any> =>
        isPlainObject(item),
      )
      .map((item) => ({
        name: typeof item.name === 'string' ? item.name.trim() : '',
        homePath: typeof item.homePath === 'string' ? item.homePath.trim() : '',
        users: cleanStringList(item.users),
        posts: cleanStringList(item.posts),
        depts: cleanStringList(item.depts),
        roles: cleanStringList(item.roles),
      }));
  }
  return model;
}

/** 序列化并归一化：规则按层级排序（用户 → 岗位 → 部门 → 角色，无选择器的排最后），同层保持相对顺序 */
export function serializeHomePathConfigModel(
  model: HomePathConfigModel,
): string {
  const rules = (model.rules ?? []).map((rule) => normalizeRule(rule));
  const tiered = rules
    .map((rule, index) => ({ rule, index, tier: getHomePathRuleTier(rule) }))
    .toSorted((a, b) => {
      const ta = a.tier === 0 ? 5 : a.tier;
      const tb = b.tier === 0 ? 5 : b.tier;
      return ta === tb ? a.index - b.index : ta - tb;
    })
    .map(({ rule }) => rule);
  return JSON.stringify({
    defaultHomePath: String(model.defaultHomePath ?? '').trim(),
    rules: tiered,
  });
}

/**
 * 校验 HOME_PATH_CONFIG 原文（与后端解析同一口径：空串视为未配置；JSON 对象；
 * 非空 defaultHomePath 与每条规则的 homePath 必须是站内绝对路径；
 * 每条规则至少一个非空选择器；选择器字段必须是字符串数组）。
 */
export function validateHomePathConfigPayload(
  value: unknown,
): HomePathConfigValidationError | null {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { type: 'jsonInvalid' };
  }
  if (!isPlainObject(parsed)) {
    return { type: 'objectRequired' };
  }
  if (
    'defaultHomePath' in parsed &&
    parsed.defaultHomePath !== undefined &&
    parsed.defaultHomePath !== null
  ) {
    const defaultHomePath = parsed.defaultHomePath;
    if (typeof defaultHomePath !== 'string') {
      return { type: 'defaultHomePathInvalid' };
    }
    if (defaultHomePath.trim() && !isValidHomePath(defaultHomePath)) {
      return { type: 'defaultHomePathInvalid' };
    }
  }
  if (!('rules' in parsed) || parsed.rules === undefined) {
    return null;
  }
  if (!Array.isArray(parsed.rules)) {
    return { type: 'rulesArrayInvalid' };
  }
  for (const [index, rule] of parsed.rules.entries()) {
    if (!isPlainObject(rule)) {
      return { index, type: 'ruleInvalid' };
    }
    if (typeof rule.homePath !== 'string' || !isValidHomePath(rule.homePath)) {
      return { index, type: 'homePathInvalid' };
    }
    let hasSelector = false;
    for (const field of HOME_PATH_SELECTOR_FIELDS) {
      if (!(field in rule) || rule[field] === undefined) {
        continue;
      }
      const list = rule[field];
      if (
        !Array.isArray(list) ||
        list.some((item: unknown) => typeof item !== 'string')
      ) {
        return { field, index, type: 'listInvalid' };
      }
      if (cleanStringList(list).length > 0) {
        hasSelector = true;
      }
    }
    if (!hasSelector) {
      return { index, type: 'selectorRequired' };
    }
  }
  return null;
}
