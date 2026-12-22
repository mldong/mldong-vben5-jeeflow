import type {
  RouteLocationNormalizedLoadedGeneric,
  RouteRecordNormalized,
} from 'vue-router';

import { describe, expect, it } from 'vitest';

import {
  configCodeFromActiveRoute,
  configCodeFromRoutePath,
  configCodeToSlug,
  isValidConfigCode,
} from './config-single';

function fakeRecord(path: string): RouteRecordNormalized {
  return { path } as RouteRecordNormalized;
}

function fakeRoute(
  path: string,
  matched: RouteRecordNormalized[],
): Pick<RouteLocationNormalizedLoadedGeneric, 'matched' | 'path'> {
  return { matched, path };
}

describe('config single route convention', () => {
  it('derives the config code from the last route segment', () => {
    expect(configCodeFromRoutePath('/sys/config/pwd-config')).toBe(
      'PWD_CONFIG',
    );
    expect(configCodeFromRoutePath('/sys/config/pwd-config/')).toBe(
      'PWD_CONFIG',
    );
    expect(configCodeFromRoutePath('/nested/sso-config')).toBe('SSO_CONFIG');
    expect(configCodeFromRoutePath('/sys/config/pwd-enabled')).toBe(
      'PWD_ENABLED',
    );
  });

  it('rejects invalid slugs and derived codes', () => {
    expect(configCodeFromRoutePath('')).toBeNull();
    expect(configCodeFromRoutePath('/')).toBeNull();
    expect(configCodeFromRoutePath('/sys/config/PWD_CONFIG')).toBeNull();
    expect(configCodeFromRoutePath('/sys/config/pwd_config')).toBeNull();
    expect(configCodeFromRoutePath('/sys/config/pwd--config')).toBeNull();
    expect(configCodeFromRoutePath('/sys/config/1-config')).toBeNull();
    expect(isValidConfigCode('_PWD_CONFIG')).toBe(false);
    expect(isValidConfigCode('PWD:CONFIG')).toBe(false);
  });

  it('keeps configCodeToSlug symmetric with the backend rule', () => {
    expect(configCodeToSlug('PWD_CONFIG')).toBe('pwd-config');
    expect(configCodeToSlug('HOME_PATH_CONFIG')).toBe('home-path-config');
  });
});

describe('configCodeFromActiveRoute', () => {
  const layoutRecord = fakeRecord('/sys/config');
  const singleRecord = fakeRecord('/sys/config/site-config');
  const indexRecord = fakeRecord('/sys/config/index');

  it('derives the code while the own route record is matched', () => {
    const route = fakeRoute('/sys/config/site-config', [
      layoutRecord,
      singleRecord,
    ]);
    expect(configCodeFromActiveRoute(route, singleRecord)).toBe('SITE_CONFIG');
  });

  it('returns null when the cached page has been left for another route', () => {
    const route = fakeRoute('/sys/config/index', [layoutRecord, indexRecord]);
    expect(configCodeFromActiveRoute(route, singleRecord)).toBeNull();
  });

  it('returns null when the own route record is missing', () => {
    const route = fakeRoute('/sys/config/site-config', [layoutRecord]);
    expect(configCodeFromActiveRoute(route, undefined)).toBeNull();
  });
});
