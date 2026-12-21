import { preferencesManager } from '@vben/preferences';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SITE_CONFIG_CODE } from '#/views/sys/config/site-config';

import {
  applyCachedSiteConfig,
  clearSiteConfig,
  getSiteConfigStorageKey,
  refreshSiteConfig,
  siteRuntime,
} from './site';

const mocks = vi.hoisted(() => ({
  sysConfigPublic: vi.fn(),
}));

vi.mock('#/api/sys/config', () => ({
  sysConfigPublic: mocks.sysConfigPublic,
}));

const snapshotRaw = JSON.stringify({
  title: '缓存标题',
  logo: 'site/202612/logo.png',
  logoDark: 'https://cdn.example.com/logo-dark.png',
  favicon: '/uploadfiles/site/favicon.png',
  loginTitle: '登录页标题',
  loginDesc: '登录页描述',
  copyright: {
    enable: true,
    companyName: '缓存公司',
    companySiteLink: 'https://www.mldong.com',
    date: '2026',
  },
});

describe('site runtime store', () => {
  beforeEach(async () => {
    vi.stubEnv('VITE_GLOB_API_URL', '/api');
    vi.stubEnv('VITE_APP_NAMESPACE', 'site-test');
    vi.stubEnv('VITE_APP_VERSION', 'v1');
    await preferencesManager.resetPreferences();
    preferencesManager.clearRuntimeOverrides();
    window.localStorage.clear();
    document.head.innerHTML = '';
    mocks.sysConfigPublic.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    preferencesManager.clearRuntimeOverrides();
    window.localStorage.clear();
  });

  it('applies last-known snapshot on startup and resolves image urls', async () => {
    window.localStorage.setItem(getSiteConfigStorageKey(), snapshotRaw);

    await applyCachedSiteConfig();

    const preferences = preferencesManager.getPreferences();
    expect(preferences.app.name).toBe('缓存标题');
    expect(preferences.logo.source).toBe(
      '/api/uploadfiles/site/202612/logo.png',
    );
    expect(preferences.logo.sourceDark).toBe(
      'https://cdn.example.com/logo-dark.png',
    );
    expect(preferences.copyright.companyName).toBe('缓存公司');
    expect(preferences.copyright.companySiteLink).toBe(
      'https://www.mldong.com',
    );
    expect(siteRuntime.loginTitle).toBe('登录页标题');
    expect(siteRuntime.loginDesc).toBe('登录页描述');
    expect(
      document.head.querySelector('link[rel~="icon"]')?.getAttribute('href'),
    ).toBe('/api/uploadfiles/site/favicon.png');
    expect(preferencesManager.getBasePreferences().app.name).not.toBe(
      '缓存标题',
    );
  });

  it('refreshes from public config, writes snapshot and keeps preferences cache clean', async () => {
    mocks.sysConfigPublic.mockResolvedValue({
      [SITE_CONFIG_CODE]: snapshotRaw,
    });

    await expect(refreshSiteConfig()).resolves.toBe(true);

    expect(preferencesManager.getPreferences().app.name).toBe('缓存标题');
    expect(window.localStorage.getItem(getSiteConfigStorageKey())).toBe(
      snapshotRaw,
    );

    await (preferencesManager as any).saveToCache();
    const preferencesCache = window.localStorage.getItem('preferences') ?? '';
    expect(preferencesCache).not.toContain('缓存标题');

    await preferencesManager.resetPreferences();
    expect(preferencesManager.getPreferences().app.name).toBe('缓存标题');
  });

  it('clears overrides and snapshot on successful empty config', async () => {
    window.localStorage.setItem(getSiteConfigStorageKey(), snapshotRaw);
    await applyCachedSiteConfig();
    expect(preferencesManager.getPreferences().app.name).toBe('缓存标题');

    const baseName = preferencesManager.getBasePreferences().app.name;
    mocks.sysConfigPublic.mockResolvedValue({});
    await expect(refreshSiteConfig()).resolves.toBe(true);
    expect(preferencesManager.getPreferences().app.name).toBe(baseName);
    expect(siteRuntime.loginTitle).toBe('');
    expect(window.localStorage.getItem(getSiteConfigStorageKey())).toBeNull();
    expect(
      document.head.querySelector('link[rel~="icon"]')?.getAttribute('href'),
    ).toBe('/favicon.ico');

    window.localStorage.setItem(getSiteConfigStorageKey(), snapshotRaw);
    await applyCachedSiteConfig();
    mocks.sysConfigPublic.mockResolvedValue({
      [SITE_CONFIG_CODE]: '{}',
    });
    await expect(refreshSiteConfig()).resolves.toBe(true);
    expect(preferencesManager.getPreferences().app.name).toBe(baseName);
    expect(window.localStorage.getItem(getSiteConfigStorageKey())).toBeNull();
  });

  it('keeps snapshot and current overrides when request fails or json is invalid', async () => {
    window.localStorage.setItem(getSiteConfigStorageKey(), snapshotRaw);
    await applyCachedSiteConfig();

    mocks.sysConfigPublic.mockRejectedValue(new Error('network down'));
    await expect(refreshSiteConfig()).resolves.toBe(false);
    expect(preferencesManager.getPreferences().app.name).toBe('缓存标题');
    expect(window.localStorage.getItem(getSiteConfigStorageKey())).toBe(
      snapshotRaw,
    );

    mocks.sysConfigPublic.mockResolvedValue({
      [SITE_CONFIG_CODE]: 'not-json',
    });
    await expect(refreshSiteConfig()).resolves.toBe(false);
    expect(preferencesManager.getPreferences().app.name).toBe('缓存标题');

    mocks.sysConfigPublic.mockResolvedValue({
      [SITE_CONFIG_CODE]: '[]',
    });
    await expect(refreshSiteConfig()).resolves.toBe(false);
    expect(preferencesManager.getPreferences().app.name).toBe('缓存标题');
  });

  it('ignores invalid snapshot and clears site runtime explicitly', async () => {
    window.localStorage.setItem(getSiteConfigStorageKey(), 'not-json');
    await applyCachedSiteConfig();
    expect(window.localStorage.getItem(getSiteConfigStorageKey())).toBeNull();
    expect(preferencesManager.getPreferences().app.name).toBe(
      preferencesManager.getBasePreferences().app.name,
    );

    window.localStorage.setItem(getSiteConfigStorageKey(), snapshotRaw);
    await applyCachedSiteConfig();
    clearSiteConfig();
    expect(preferencesManager.getPreferences().app.name).toBe(
      preferencesManager.getBasePreferences().app.name,
    );
    expect(window.localStorage.getItem(getSiteConfigStorageKey())).toBeNull();
  });
});
