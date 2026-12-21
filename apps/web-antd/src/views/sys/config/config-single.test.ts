import { describe, expect, it } from 'vitest';

import {
  configCodeFromRoutePath,
  configCodeToSlug,
  isValidConfigCode,
} from './config-single';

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
