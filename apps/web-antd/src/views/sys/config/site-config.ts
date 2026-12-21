export const SITE_CONFIG_CODE = 'PUBLIC_SITE_CONFIG';
export const SITE_ASSET_OBJECT_TYPE = 'site';
export const SITE_ASSET_URL_MAX_LENGTH = 500;

const IMAGE_FIELDS = ['logo', 'logoDark', 'favicon'] as const;
const SITE_STRING_FIELDS = [
  'title',
  'logo',
  'logoDark',
  'favicon',
  'loginTitle',
  'loginDesc',
] as const;
const COPYRIGHT_STRING_FIELDS = [
  'companyName',
  'companySiteLink',
  'date',
  'icp',
  'icpLink',
] as const;
const COPYRIGHT_KNOWN_KEYS = new Set<string>([
  ...COPYRIGHT_STRING_FIELDS,
  'enable',
]);
const SITE_KNOWN_KEYS = new Set<string>([...SITE_STRING_FIELDS, 'copyright']);

export interface SiteCopyrightModel {
  companyName?: string;
  companySiteLink?: string;
  date?: string;
  enable?: boolean;
  extra: Record<string, unknown>;
  icp?: string;
  icpLink?: string;
}

export interface SiteConfigModel {
  copyright: SiteCopyrightModel;
  extra: Record<string, unknown>;
  favicon: string;
  logo: string;
  logoDark: string;
  loginDesc: string;
  loginTitle: string;
  title: string;
}

export type SiteConfigValidationError =
  | {
      field?: string;
      max?: number;
      type: 'fieldTypeInvalid' | 'linkInvalid' | 'tooLong' | 'urlInvalid';
    }
  | { field?: string; type: 'jsonInvalid' | 'objectRequired' };

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function copyUnknownKeys(
  source: Record<string, any>,
  knownKeys: Set<string>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (!knownKeys.has(key)) {
      result[key] = value;
    }
  }
  return result;
}

export function createDefaultSiteConfigModel(): SiteConfigModel {
  return {
    copyright: {
      extra: {},
    },
    extra: {},
    favicon: '',
    logo: '',
    logoDark: '',
    loginDesc: '',
    loginTitle: '',
    title: '',
  };
}

export function parseSiteConfigModel(raw?: string): SiteConfigModel {
  const model = createDefaultSiteConfigModel();
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) {
    return model;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return model;
  }
  if (!isPlainObject(parsed)) {
    return model;
  }
  for (const field of SITE_STRING_FIELDS) {
    const fieldValue = parsed[field];
    if (typeof fieldValue === 'string') {
      model[field] = fieldValue.trim();
    }
  }
  if (isPlainObject(parsed.copyright)) {
    const copyright = parsed.copyright;
    if (typeof copyright.enable === 'boolean') {
      model.copyright.enable = copyright.enable;
    }
    for (const field of COPYRIGHT_STRING_FIELDS) {
      const fieldValue = copyright[field];
      if (typeof fieldValue === 'string') {
        model.copyright[field] = fieldValue.trim();
      }
    }
    model.copyright.extra = copyUnknownKeys(copyright, COPYRIGHT_KNOWN_KEYS);
  }
  model.extra = copyUnknownKeys(parsed, SITE_KNOWN_KEYS);
  return model;
}

export function serializeSiteConfigModel(model: SiteConfigModel): string {
  const output: Record<string, unknown> = {
    ...(isPlainObject(model.extra) ? model.extra : {}),
  };
  for (const field of SITE_STRING_FIELDS) {
    const value = String(model[field] ?? '').trim();
    if (value) {
      output[field] = value;
    }
  }
  const copyright = model.copyright ?? createDefaultSiteConfigModel().copyright;
  const copyrightOutput: Record<string, unknown> = {
    ...(isPlainObject(copyright.extra) ? copyright.extra : {}),
  };
  if (typeof copyright.enable === 'boolean') {
    copyrightOutput.enable = copyright.enable;
  }
  for (const field of COPYRIGHT_STRING_FIELDS) {
    const value = String(copyright[field] ?? '').trim();
    if (value) {
      copyrightOutput[field] = value;
    }
  }
  if (Object.keys(copyrightOutput).length > 0) {
    output.copyright = copyrightOutput;
  }
  return JSON.stringify(output);
}

export function isValidExternalLink(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const link = value.trim();
  if (!link) {
    return true;
  }
  if (link.length > SITE_ASSET_URL_MAX_LENGTH || /[\s\\]/.test(link)) {
    return false;
  }
  try {
    const url = new URL(link);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

export function isValidSiteAssetUrl(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const url = value.trim();
  const hasControlChar = [...url].some((char) => {
    const code = char.codePointAt(0) ?? 0;
    return code <= 31 || code === 127;
  });
  if (
    !url ||
    url.length > SITE_ASSET_URL_MAX_LENGTH ||
    hasControlChar ||
    /[\s\\]/.test(url)
  ) {
    return false;
  }
  if (
    /\.\.|%2e%2e|%2f|%5c/i.test(url) ||
    /^(?:blob|data|javascript):/i.test(url)
  ) {
    return false;
  }
  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      return Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }
  if (url.startsWith('//')) {
    return false;
  }
  if (url.startsWith('/')) {
    return url.length > 1;
  }
  return /^[a-z0-9_-]+(?:\/[a-z0-9._-]+)+$/i.test(url);
}

export function validateSiteConfigPayload(
  value: unknown,
): null | SiteConfigValidationError {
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
  for (const field of ['title', 'loginTitle', 'loginDesc'] as const) {
    if (
      field in parsed &&
      parsed[field] !== undefined &&
      typeof parsed[field] !== 'string'
    ) {
      return { field, type: 'fieldTypeInvalid' };
    }
  }
  for (const field of IMAGE_FIELDS) {
    if (!(field in parsed) || parsed[field] === undefined) {
      continue;
    }
    if (typeof parsed[field] !== 'string') {
      return { field, type: 'fieldTypeInvalid' };
    }
    const assetUrl = parsed[field].trim();
    if (!assetUrl) {
      continue;
    }
    if (assetUrl.length > SITE_ASSET_URL_MAX_LENGTH) {
      return {
        field,
        max: SITE_ASSET_URL_MAX_LENGTH,
        type: 'tooLong',
      };
    }
    if (!isValidSiteAssetUrl(assetUrl)) {
      return { field, type: 'urlInvalid' };
    }
  }
  if (parsed.copyright !== undefined) {
    if (!isPlainObject(parsed.copyright)) {
      return { field: 'copyright', type: 'fieldTypeInvalid' };
    }
    const copyright = parsed.copyright;
    if (
      'enable' in copyright &&
      copyright.enable !== undefined &&
      typeof copyright.enable !== 'boolean'
    ) {
      return { field: 'copyright.enable', type: 'fieldTypeInvalid' };
    }
    for (const field of ['companyName', 'date', 'icp'] as const) {
      if (
        field in copyright &&
        copyright[field] !== undefined &&
        typeof copyright[field] !== 'string'
      ) {
        return { field: `copyright.${field}`, type: 'fieldTypeInvalid' };
      }
    }
    for (const field of ['companySiteLink', 'icpLink'] as const) {
      if (!(field in copyright) || copyright[field] === undefined) {
        continue;
      }
      if (typeof copyright[field] !== 'string') {
        return { field: `copyright.${field}`, type: 'fieldTypeInvalid' };
      }
      const link = copyright[field].trim();
      if (!link) {
        continue;
      }
      if (link.length > SITE_ASSET_URL_MAX_LENGTH) {
        return {
          field: `copyright.${field}`,
          max: SITE_ASSET_URL_MAX_LENGTH,
          type: 'tooLong',
        };
      }
      if (!isValidExternalLink(link)) {
        return { field: `copyright.${field}`, type: 'linkInvalid' };
      }
    }
  }
  return null;
}

function joinApiUrl(apiBase: string, path: string): string {
  const base = String(apiBase ?? '')
    .trim()
    .replace(/\/+$/, '');
  if (!base) {
    return path;
  }
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * 展示侧把站点配置里的图片地址还原为可加载的全地址：
 * - http(s):// 或 // 开头原样；
 * - 根相对 /... 拼 API 基座；
 * - 裸相对键（site/202612/x.png、mldong/...）视为 /uploadfiles/ 下的相对路径；
 * - 已带 uploadfiles/、upload/、storage/ 首段的相对串按站内路径处理。
 */
export function resolveSiteAssetUrl(raw?: string, apiBase = ''): string {
  const value = String(raw ?? '').trim();
  if (!value) {
    return '';
  }
  if (/^(?:https?:)?\/\//i.test(value)) {
    return value;
  }
  if (value.startsWith('/')) {
    return joinApiUrl(apiBase, value);
  }
  if (/^(?:uploadfiles|upload|storage)\//i.test(value)) {
    return joinApiUrl(apiBase, `/${value}`);
  }
  return joinApiUrl(apiBase, `/uploadfiles/${value}`);
}
