import type {
  SiteConfigModel,
  SiteCopyrightModel,
} from '#/views/sys/config/site-config';

import { reactive } from 'vue';

import { useAppConfig } from '@vben/hooks';
import { preferencesManager } from '@vben/preferences';

import { sysConfigPublic } from '#/api/sys/config';
import {
  createDefaultSiteConfigModel,
  isValidExternalLink,
  isValidSiteAssetUrl,
  parseSiteConfigModel,
  resolveSiteAssetUrl,
  serializeSiteConfigModel,
  SITE_CONFIG_CODE,
  validateSiteConfigPayload,
} from '#/views/sys/config/site-config';

type SiteOverrides = Parameters<
  typeof preferencesManager.setRuntimeOverrides
>[0];

export interface SiteRuntimeInfo {
  loginDesc: string;
  loginTitle: string;
}

export const siteRuntime = reactive<SiteRuntimeInfo>({
  loginDesc: '',
  loginTitle: '',
});

const DEFAULT_FAVICON_HREF = '/favicon.ico';
const EMPTY_MAPPING = createDefaultSiteConfigModel();

function getSiteApiBase(): string {
  try {
    const config = useAppConfig(import.meta.env, import.meta.env.PROD);
    return String(config.apiURL ?? '').trim();
  } catch {
    return String(import.meta.env.VITE_GLOB_API_URL ?? '').trim();
  }
}

export function getSiteConfigStorageKey(): string {
  const env = import.meta.env.PROD ? 'prod' : 'dev';
  const namespace = `${import.meta.env.VITE_APP_NAMESPACE}-${
    import.meta.env.VITE_APP_VERSION
  }-${env}`;
  return `${namespace}-site-config-last`;
}

function readSnapshot(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return '';
  }
  try {
    return window.localStorage.getItem(getSiteConfigStorageKey()) ?? '';
  } catch {
    return '';
  }
}

function writeSnapshot(raw: string) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    const key = getSiteConfigStorageKey();
    if (raw.trim()) {
      window.localStorage.setItem(key, raw);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // 本地缓存不可用时忽略，按当前内存状态兜底
  }
}

function applyFavicon(href: string) {
  if (typeof document === 'undefined' || !document.head) {
    return;
  }
  let link = document.head.querySelector<HTMLLinkElement>('link[rel~="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.append(link);
  }
  link.setAttribute('href', href || DEFAULT_FAVICON_HREF);
}

function buildCopyrightOverride(
  copyright?: SiteCopyrightModel,
): SiteOverrides['copyright'] {
  if (!copyright) {
    return undefined;
  }
  const result: Record<string, any> = {};
  if (typeof copyright.enable === 'boolean') {
    result.enable = copyright.enable;
  }
  for (const field of ['companyName', 'date', 'icp'] as const) {
    const value = String(copyright[field] ?? '').trim();
    if (value) {
      result[field] = value;
    }
  }
  for (const field of ['companySiteLink', 'icpLink'] as const) {
    const value = String(copyright[field] ?? '').trim();
    if (value && isValidExternalLink(value)) {
      result[field] = value;
    }
  }
  return Object.keys(result).length > 0
    ? (result as SiteOverrides['copyright'])
    : undefined;
}

function buildRuntimeOverrides(
  model: SiteConfigModel,
  apiBase: string,
): SiteOverrides {
  const overrides: SiteOverrides = {};

  const app: Record<string, unknown> = {};
  if (model.title) {
    app.name = model.title;
  }
  if (Object.keys(app).length > 0) {
    overrides.app = app as SiteOverrides['app'];
  }

  const logo: Record<string, unknown> = {};
  if (model.logo && isValidSiteAssetUrl(model.logo)) {
    logo.source = resolveSiteAssetUrl(model.logo, apiBase);
  }
  if (model.logoDark && isValidSiteAssetUrl(model.logoDark)) {
    logo.sourceDark = resolveSiteAssetUrl(model.logoDark, apiBase);
  }
  if (Object.keys(logo).length > 0) {
    overrides.logo = logo as SiteOverrides['logo'];
  }

  const copyright = buildCopyrightOverride(model.copyright);
  if (copyright) {
    overrides.copyright = copyright;
  }
  return overrides;
}

function applyModelToRuntime(model: SiteConfigModel, raw?: string) {
  const apiBase = getSiteApiBase();
  const overrides = buildRuntimeOverrides(model, apiBase);
  preferencesManager.setRuntimeOverrides(overrides);
  siteRuntime.loginTitle = model.loginTitle || EMPTY_MAPPING.loginTitle;
  siteRuntime.loginDesc = model.loginDesc || EMPTY_MAPPING.loginDesc;
  const favicon =
    model.favicon && isValidSiteAssetUrl(model.favicon)
      ? resolveSiteAssetUrl(model.favicon, apiBase)
      : '';
  applyFavicon(favicon);
  if (raw !== undefined) {
    writeSnapshot(raw);
  }
}

function clearRuntime(clearSnapshot = true) {
  preferencesManager.clearRuntimeOverrides();
  siteRuntime.loginTitle = '';
  siteRuntime.loginDesc = '';
  applyFavicon('');
  if (clearSnapshot) {
    writeSnapshot('');
  }
}

export async function applyCachedSiteConfig(): Promise<void> {
  const raw = readSnapshot();
  if (!raw) {
    return;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    writeSnapshot('');
    return;
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    writeSnapshot('');
    return;
  }
  if (validateSiteConfigPayload(raw)) {
    writeSnapshot('');
    return;
  }
  const model = parseSiteConfigModel(raw);
  if (serializeSiteConfigModel(model) === '{}') {
    clearRuntime(true);
    return;
  }
  applyModelToRuntime(model, raw);
}

export async function refreshSiteConfig(): Promise<boolean> {
  try {
    const configMap = await sysConfigPublic();
    const raw =
      typeof configMap?.[SITE_CONFIG_CODE] === 'string'
        ? configMap[SITE_CONFIG_CODE].trim()
        : '';
    if (!raw) {
      clearRuntime(true);
      return true;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      console.warn(
        '[site-config] invalid PUBLIC_SITE_CONFIG JSON, keep last known',
      );
      return false;
    }
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      console.warn(
        '[site-config] PUBLIC_SITE_CONFIG must be an object, keep last known',
      );
      return false;
    }
    const model = parseSiteConfigModel(raw);
    if (serializeSiteConfigModel(model) === '{}') {
      clearRuntime(true);
      return true;
    }
    applyModelToRuntime(model, raw);
    return true;
  } catch (error) {
    console.warn(
      '[site-config] refresh failed, keep last known site config',
      error,
    );
    return false;
  }
}

export const reloadSiteConfig = refreshSiteConfig;
export const clearSiteConfig = clearRuntime;
