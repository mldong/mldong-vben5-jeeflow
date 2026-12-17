import { $t } from '#/locales';

export type ConfigValueKind = 'boolean' | 'json' | 'number' | 'sso';

const registry = new Map<string, ConfigValueKind>();

function normalizeCode(code?: string) {
  return String(code ?? '')
    .trim()
    .toUpperCase();
}

export function registerConfigValueKind(code: string, kind: ConfigValueKind) {
  const normalized = normalizeCode(code);
  if (!normalized) {
    return;
  }
  registry.set(normalized, kind);
}

export function getConfigValueKind(code?: string): ConfigValueKind | undefined {
  const normalized = normalizeCode(code);
  if (!normalized) {
    return undefined;
  }
  return registry.get(normalized);
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateSsoConfig(value: unknown): null | string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) {
    return $t('sys.configValue.sso.required');
  }
  let parsed: any;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return $t('sys.configValue.sso.jsonInvalid');
  }
  if (!isPlainObject(parsed)) {
    return $t('sys.configValue.sso.objectRequired');
  }
  if ('systemCode' in parsed && typeof parsed.systemCode !== 'string') {
    return $t('sys.configValue.sso.systemCodeInvalid');
  }
  if ('ticketTtlSeconds' in parsed) {
    const ttl = parsed.ticketTtlSeconds;
    if (
      typeof ttl !== 'number' ||
      !Number.isFinite(ttl) ||
      ttl < 1 ||
      ttl > 600
    ) {
      return $t('sys.configValue.sso.ttlInvalid');
    }
  }
  if ('trustedSystems' in parsed) {
    if (!Array.isArray(parsed.trustedSystems)) {
      return $t('sys.configValue.sso.trustedSystemsInvalid');
    }
    if (parsed.trustedSystems.some((item: unknown) => !isPlainObject(item))) {
      return $t('sys.configValue.sso.trustedSystemsItemInvalid');
    }
  }
  return null;
}

export function validateConfigValue(
  code: string | undefined,
  value: unknown,
): null | string {
  const kind = getConfigValueKind(code);
  if (kind === 'sso') {
    return validateSsoConfig(value);
  }
  return null;
}

registerConfigValueKind('SSO_ENABLED', 'boolean');
registerConfigValueKind('SSO_CONFIG', 'sso');
registerConfigValueKind('MOLE_CAPTCHA_OPEN', 'boolean');
registerConfigValueKind('MOLE_SM2_OPEN_FLAG', 'boolean');
registerConfigValueKind('RESUBMIT_LIMIT_OPEN', 'boolean');
registerConfigValueKind('DEFAULT_SCHEMA_OPEN_FLAG', 'boolean');
