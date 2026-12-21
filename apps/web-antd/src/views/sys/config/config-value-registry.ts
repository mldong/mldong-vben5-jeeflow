import { $t } from '#/locales';

import { validateHomePathConfigPayload } from './home-path-config';
import { validatePwdConfigPayload } from './pwd-config';
import { SITE_CONFIG_CODE, validateSiteConfigPayload } from './site-config';

export type ConfigValueKind =
  | 'boolean'
  | 'homePath'
  | 'json'
  | 'number'
  | 'pwd'
  | 'site'
  | 'sso';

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

function validatePwdConfig(value: unknown): null | string {
  const error = validatePwdConfigPayload(value);
  if (!error) {
    return null;
  }
  switch (error.type) {
    case 'booleanFieldInvalid': {
      return $t('sys.configValue.pwd.booleanFieldInvalid', {
        field: error.field,
      });
    }
    case 'integerMinInvalid': {
      return $t('sys.configValue.pwd.integerMinInvalid', {
        field: error.field,
        min: error.min,
      });
    }
    case 'integerRangeInvalid': {
      return $t('sys.configValue.pwd.integerRangeInvalid', {
        field: error.field,
        max: error.max,
        min: error.min,
      });
    }
    case 'jsonInvalid': {
      return $t('sys.configValue.pwd.jsonInvalid');
    }
    case 'objectRequired': {
      return $t('sys.configValue.pwd.objectRequired');
    }
    case 'required': {
      return $t('sys.configValue.pwd.required');
    }
    case 'stringArrayInvalid': {
      return $t('sys.configValue.pwd.stringArrayInvalid', {
        field: error.field,
      });
    }
  }
}

function validateHomePathConfig(value: unknown): null | string {
  const error = validateHomePathConfigPayload(value);
  if (!error) {
    return null;
  }
  switch (error.type) {
    case 'defaultHomePathInvalid': {
      return $t('sys.configValue.homePath.defaultHomePathInvalid');
    }
    case 'homePathInvalid': {
      return $t('sys.configValue.homePath.homePathInvalid', {
        index: error.index + 1,
      });
    }
    case 'jsonInvalid': {
      return $t('sys.configValue.homePath.jsonInvalid');
    }
    case 'listInvalid': {
      return $t('sys.configValue.homePath.listInvalid', {
        field: error.field,
        index: error.index + 1,
      });
    }
    case 'objectRequired': {
      return $t('sys.configValue.homePath.objectRequired');
    }
    case 'ruleInvalid': {
      return $t('sys.configValue.homePath.ruleInvalid', {
        index: error.index + 1,
      });
    }
    case 'rulesArrayInvalid': {
      return $t('sys.configValue.homePath.rulesArrayInvalid');
    }
    case 'selectorRequired': {
      return $t('sys.configValue.homePath.selectorRequired', {
        index: error.index + 1,
      });
    }
  }
}

function validateSiteConfig(value: unknown): null | string {
  const error = validateSiteConfigPayload(value);
  if (!error) {
    return null;
  }
  switch (error.type) {
    case 'fieldTypeInvalid': {
      return $t('sys.configValue.site.fieldTypeInvalid', {
        field: error.field ?? '',
      });
    }
    case 'jsonInvalid': {
      return $t('sys.configValue.site.jsonInvalid');
    }
    case 'linkInvalid': {
      return $t('sys.configValue.site.linkInvalid', {
        field: error.field ?? '',
      });
    }
    case 'objectRequired': {
      return $t('sys.configValue.site.objectRequired');
    }
    case 'tooLong': {
      return $t('sys.configValue.site.tooLong', {
        field: error.field ?? '',
        max: error.max ?? 500,
      });
    }
    case 'urlInvalid': {
      return $t('sys.configValue.site.urlInvalid', {
        field: error.field ?? '',
      });
    }
  }
}

export function validateConfigValue(
  code: string | undefined,
  value: unknown,
): null | string {
  const kind = getConfigValueKind(code);
  if (kind === 'sso') {
    return validateSsoConfig(value);
  }
  if (kind === 'pwd') {
    return validatePwdConfig(value);
  }
  if (kind === 'homePath') {
    return validateHomePathConfig(value);
  }
  if (kind === 'site') {
    return validateSiteConfig(value);
  }
  return null;
}

registerConfigValueKind('SSO_ENABLED', 'boolean');
registerConfigValueKind('SSO_CONFIG', 'sso');
registerConfigValueKind('PWD_ENABLED', 'boolean');
registerConfigValueKind('PWD_CONFIG', 'pwd');
registerConfigValueKind('HOME_PATH_CONFIG', 'homePath');
registerConfigValueKind(SITE_CONFIG_CODE, 'site');
registerConfigValueKind('MOLE_CAPTCHA_OPEN', 'boolean');
registerConfigValueKind('MOLE_SM2_OPEN_FLAG', 'boolean');
registerConfigValueKind('RESUBMIT_LIMIT_OPEN', 'boolean');
registerConfigValueKind('DEFAULT_SCHEMA_OPEN_FLAG', 'boolean');
