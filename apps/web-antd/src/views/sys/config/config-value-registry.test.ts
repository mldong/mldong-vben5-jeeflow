import { describe, expect, it } from 'vitest';

import {
  getConfigValueKind,
  validateConfigValue,
} from './config-value-registry';

describe('config value registry site kind', () => {
  it('maps PUBLIC_SITE_CONFIG to site kind case-insensitively', () => {
    expect(getConfigValueKind('PUBLIC_SITE_CONFIG')).toBe('site');
    expect(getConfigValueKind(' public_site_config ')).toBe('site');
  });

  it('validates PUBLIC_SITE_CONFIG through the registry branch', () => {
    expect(validateConfigValue('PUBLIC_SITE_CONFIG', '{}')).toBeNull();
    expect(
      validateConfigValue('PUBLIC_SITE_CONFIG', '{"title":"mldong"}'),
    ).toBeNull();
    expect(validateConfigValue('PUBLIC_SITE_CONFIG', '')).toBeNull();
    expect(validateConfigValue('PUBLIC_SITE_CONFIG', '{')).not.toBeNull();
    expect(validateConfigValue('PUBLIC_SITE_CONFIG', '[]')).not.toBeNull();
    expect(
      validateConfigValue(
        'PUBLIC_SITE_CONFIG',
        '{"logo":"javascript:alert(1)"}',
      ),
    ).not.toBeNull();
    expect(
      validateConfigValue('PUBLIC_SITE_CONFIG', '{"title":123}'),
    ).not.toBeNull();
    expect(validateConfigValue('OTHER_CONFIG', 'not-json')).toBeNull();
  });
});
