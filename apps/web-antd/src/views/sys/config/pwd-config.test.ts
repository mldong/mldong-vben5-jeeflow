import { describe, expect, it } from 'vitest';

import {
  createDefaultPwdConfig,
  parsePwdConfigModel,
  serializePwdConfigModel,
  validatePwdConfigPayload,
} from './pwd-config';

describe('pwd config model', () => {
  it('exposes the 13-field default policy', () => {
    expect(createDefaultPwdConfig()).toEqual({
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
    });
  });

  it('falls back to defaults for missing or invalid fields', () => {
    const parsed = parsePwdConfigModel(
      JSON.stringify({
        strengthEnabled: 'yes',
        minLength: 0,
        requiredClasses: 9,
        maxRepeat: 2,
        forbidUsername: false,
        historyCount: -1,
        lockMinutes: 10,
        loginPwdEnabled: false,
        loginPwdExemptAccounts: [' admin ', 123, ''],
        loginPwdExemptRoles: 'dept_handler',
        unknownField: true,
      }),
    );
    expect(parsed.strengthEnabled).toBe(true);
    expect(parsed.minLength).toBe(8);
    expect(parsed.requiredClasses).toBe(3);
    expect(parsed.maxRepeat).toBe(2);
    expect(parsed.forbidUsername).toBe(false);
    expect(parsed.historyCount).toBe(1);
    expect(parsed.lockMinutes).toBe(10);
    expect(parsed.loginPwdEnabled).toBe(false);
    expect(parsed.loginPwdExemptAccounts).toEqual(['admin']);
    expect(parsed.loginPwdExemptRoles).toEqual([]);
  });

  it('falls back to the default model for invalid raw JSON', () => {
    expect(parsePwdConfigModel('not-json')).toEqual(createDefaultPwdConfig());
    expect(parsePwdConfigModel('[]')).toEqual(createDefaultPwdConfig());
    expect(parsePwdConfigModel('')).toEqual(createDefaultPwdConfig());
  });

  it('serializes all 13 fields in contract order', () => {
    const serialized = serializePwdConfigModel({
      ...createDefaultPwdConfig(),
      loginPwdExemptAccounts: [' admin ', ''],
      loginPwdExemptRoles: ['dept_handler'],
    });
    expect(serialized).toBe(
      '{"strengthEnabled":true,"minLength":8,"requiredClasses":3,"maxRepeat":5,"forbidUsername":true,"maxAgeDays":90,"warnDays":7,"historyCount":1,"failLimit":5,"lockMinutes":30,"loginPwdEnabled":true,"loginPwdExemptAccounts":["admin"],"loginPwdExemptRoles":["dept_handler"]}',
    );
  });
});

describe('pwd config validation', () => {
  it('rejects empty, non-JSON and non-object values', () => {
    expect(validatePwdConfigPayload('')).toEqual({ type: 'required' });
    expect(validatePwdConfigPayload('not-json')).toEqual({
      type: 'jsonInvalid',
    });
    expect(validatePwdConfigPayload('[]')).toEqual({ type: 'objectRequired' });
  });

  it('accepts a partial object and ignores unknown fields', () => {
    expect(
      validatePwdConfigPayload(
        JSON.stringify({ minLength: 10, someFutureField: 'x' }),
      ),
    ).toBeNull();
    expect(
      validatePwdConfigPayload(JSON.stringify(createDefaultPwdConfig())),
    ).toBeNull();
  });

  it('enforces boolean, integer and string-array field rules', () => {
    expect(
      validatePwdConfigPayload(JSON.stringify({ forbidUsername: 'true' })),
    ).toEqual({ field: 'forbidUsername', type: 'booleanFieldInvalid' });
    expect(validatePwdConfigPayload(JSON.stringify({ minLength: 0 }))).toEqual({
      field: 'minLength',
      max: 128,
      min: 1,
      type: 'integerRangeInvalid',
    });
    expect(
      validatePwdConfigPayload(JSON.stringify({ minLength: 8.5 })),
    ).toEqual({
      field: 'minLength',
      max: 128,
      min: 1,
      type: 'integerRangeInvalid',
    });
    expect(validatePwdConfigPayload(JSON.stringify({ maxRepeat: -1 }))).toEqual(
      {
        field: 'maxRepeat',
        min: 0,
        type: 'integerMinInvalid',
      },
    );
    expect(
      validatePwdConfigPayload(
        JSON.stringify({ loginPwdExemptRoles: ['dept_handler', 1] }),
      ),
    ).toEqual({
      field: 'loginPwdExemptRoles',
      type: 'stringArrayInvalid',
    });
  });
});
