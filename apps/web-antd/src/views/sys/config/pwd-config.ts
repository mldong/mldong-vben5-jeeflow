export interface PwdConfigModel {
  failLimit: number;
  forbidUsername: boolean;
  historyCount: number;
  lockMinutes: number;
  loginPwdEnabled: boolean;
  loginPwdExemptAccounts: string[];
  loginPwdExemptRoles: string[];
  maxAgeDays: number;
  maxRepeat: number;
  minLength: number;
  requiredClasses: number;
  strengthEnabled: boolean;
  warnDays: number;
}

export type PwdConfigValidationError =
  | {
      field: string;
      max?: number;
      min?: number;
      type:
        | 'booleanFieldInvalid'
        | 'integerMinInvalid'
        | 'integerRangeInvalid'
        | 'stringArrayInvalid';
    }
  | { type: 'jsonInvalid' }
  | { type: 'objectRequired' }
  | { type: 'required' };

const PWD_BOOL_FIELDS = [
  'strengthEnabled',
  'forbidUsername',
  'loginPwdEnabled',
] as const;

const PWD_INT_RULES: Array<[string, number, null | number]> = [
  ['minLength', 1, 128],
  ['requiredClasses', 0, 4],
  ['maxRepeat', 0, null],
  ['maxAgeDays', 0, null],
  ['warnDays', 0, null],
  ['historyCount', 0, null],
  ['failLimit', 0, null],
  ['lockMinutes', 1, null],
];

const PWD_STRING_ARRAY_FIELDS = [
  'loginPwdExemptAccounts',
  'loginPwdExemptRoles',
] as const;

export function createDefaultPwdConfig(): PwdConfigModel {
  return {
    strengthEnabled: true,
    minLength: 8,
    requiredClasses: 3,
    maxRepeat: 5,
    forbidUsername: true,
    maxAgeDays: 90,
    warnDays: 7,
    historyCount: 1,
    failLimit: 5,
    lockMinutes: 30,
    loginPwdEnabled: true,
    loginPwdExemptAccounts: [],
    loginPwdExemptRoles: [],
  };
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function parseIntInRange(
  value: unknown,
  fallback: number,
  min: number,
  max: null | number,
): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < min ||
    (max !== null && value > max)
  ) {
    return fallback;
  }
  return value;
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parsePwdConfigModel(raw?: string): PwdConfigModel {
  const model = createDefaultPwdConfig();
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
  model.strengthEnabled = parseBool(
    parsed.strengthEnabled,
    model.strengthEnabled,
  );
  model.minLength = parseIntInRange(parsed.minLength, model.minLength, 1, 128);
  model.requiredClasses = parseIntInRange(
    parsed.requiredClasses,
    model.requiredClasses,
    0,
    4,
  );
  model.maxRepeat = parseIntInRange(parsed.maxRepeat, model.maxRepeat, 0, null);
  model.forbidUsername = parseBool(parsed.forbidUsername, model.forbidUsername);
  model.maxAgeDays = parseIntInRange(
    parsed.maxAgeDays,
    model.maxAgeDays,
    0,
    null,
  );
  model.warnDays = parseIntInRange(parsed.warnDays, model.warnDays, 0, null);
  model.historyCount = parseIntInRange(
    parsed.historyCount,
    model.historyCount,
    0,
    null,
  );
  model.failLimit = parseIntInRange(parsed.failLimit, model.failLimit, 0, null);
  model.lockMinutes = parseIntInRange(
    parsed.lockMinutes,
    model.lockMinutes,
    1,
    null,
  );
  model.loginPwdEnabled = parseBool(
    parsed.loginPwdEnabled,
    model.loginPwdEnabled,
  );
  model.loginPwdExemptAccounts = parseStringArray(
    parsed.loginPwdExemptAccounts,
  );
  model.loginPwdExemptRoles = parseStringArray(parsed.loginPwdExemptRoles);
  return model;
}

export function serializePwdConfigModel(model: PwdConfigModel): string {
  const normalizeArray = (items: string[]) =>
    (items ?? []).map((item) => String(item).trim()).filter(Boolean);
  return JSON.stringify({
    strengthEnabled: Boolean(model.strengthEnabled),
    minLength: Number(model.minLength),
    requiredClasses: Number(model.requiredClasses),
    maxRepeat: Number(model.maxRepeat),
    forbidUsername: Boolean(model.forbidUsername),
    maxAgeDays: Number(model.maxAgeDays),
    warnDays: Number(model.warnDays),
    historyCount: Number(model.historyCount),
    failLimit: Number(model.failLimit),
    lockMinutes: Number(model.lockMinutes),
    loginPwdEnabled: Boolean(model.loginPwdEnabled),
    loginPwdExemptAccounts: normalizeArray(model.loginPwdExemptAccounts),
    loginPwdExemptRoles: normalizeArray(model.loginPwdExemptRoles),
  });
}

/**
 * 校验 PWD_CONFIG 原文（与后端解析同一口径：合法 JSON 对象；已列字段类型/范围必须正确，
 * 未列字段不校验）。
 */
export function validatePwdConfigPayload(
  value: unknown,
): null | PwdConfigValidationError {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) {
    return { type: 'required' };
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
  for (const field of PWD_BOOL_FIELDS) {
    if (field in parsed && typeof parsed[field] !== 'boolean') {
      return { field, type: 'booleanFieldInvalid' };
    }
  }
  for (const [field, min, max] of PWD_INT_RULES) {
    if (!(field in parsed)) {
      continue;
    }
    const fieldValue = parsed[field];
    const invalid =
      typeof fieldValue !== 'number' ||
      !Number.isFinite(fieldValue) ||
      !Number.isInteger(fieldValue) ||
      fieldValue < min ||
      (max !== null && fieldValue > max);
    if (invalid) {
      return max === null
        ? { field, min, type: 'integerMinInvalid' }
        : { field, max, min, type: 'integerRangeInvalid' };
    }
  }
  for (const field of PWD_STRING_ARRAY_FIELDS) {
    if (!(field in parsed)) {
      continue;
    }
    const fieldValue = parsed[field];
    if (
      !Array.isArray(fieldValue) ||
      fieldValue.some((item: unknown) => typeof item !== 'string')
    ) {
      return { field, type: 'stringArrayInvalid' };
    }
  }
  return null;
}
