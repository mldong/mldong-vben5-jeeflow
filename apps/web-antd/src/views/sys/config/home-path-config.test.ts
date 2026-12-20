import { describe, expect, it } from 'vitest';

import {
  createDefaultHomePathConfig,
  createHomePathRule,
  getHomePathRuleTier,
  isValidHomePath,
  parseHomePathConfigModel,
  serializeHomePathConfigModel,
  validateHomePathConfigPayload,
} from './home-path-config';

describe('home path config model', () => {
  it('exposes an empty default config', () => {
    expect(createDefaultHomePathConfig()).toEqual({
      defaultHomePath: '',
      rules: [],
    });
  });

  it('validates in-site absolute paths', () => {
    expect(isValidHomePath('/dsh/console')).toBe(true);
    expect(isValidHomePath(' /portal/account ')).toBe(true);
    expect(isValidHomePath('/')).toBe(true);
    expect(isValidHomePath(`/${'a'.repeat(254)}`)).toBe(true);

    expect(isValidHomePath(`/${'a'.repeat(255)}`)).toBe(false);
    expect(isValidHomePath('')).toBe(false);
    expect(isValidHomePath('   ')).toBe(false);
    expect(isValidHomePath('dsh/console')).toBe(false);
    expect(isValidHomePath('//evil.example')).toBe(false);
    expect(isValidHomePath('https://evil.example')).toBe(false);
    expect(isValidHomePath('/dsh console')).toBe(false);
    expect(isValidHomePath(String.raw`/dsh\console`)).toBe(false);
    expect(isValidHomePath('/dsh\nconsole')).toBe(false);
    expect(isValidHomePath(123)).toBe(false);
  });

  it('derives rule tier by highest-priority selector', () => {
    expect(getHomePathRuleTier(createHomePathRule())).toBe(0);
    expect(
      getHomePathRuleTier({
        ...createHomePathRule(),
        depts: ['hq'],
        roles: ['dsh_ops'],
      }),
    ).toBe(3);
    expect(
      getHomePathRuleTier({
        ...createHomePathRule(),
        posts: ['manager'],
        roles: ['dsh_ops'],
      }),
    ).toBe(2);
    expect(
      getHomePathRuleTier({
        ...createHomePathRule(),
        posts: ['manager'],
        users: ['alice'],
      }),
    ).toBe(1);
    expect(
      getHomePathRuleTier({
        ...createHomePathRule(),
        roles: ['dsh_ops'],
      }),
    ).toBe(4);
    expect(
      getHomePathRuleTier({
        ...createHomePathRule(),
        roles: ['  '],
      }),
    ).toBe(0);
  });

  it('accepts blank and valid payloads', () => {
    expect(validateHomePathConfigPayload('')).toBeNull();
    expect(validateHomePathConfigPayload('   ')).toBeNull();
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({
          defaultHomePath: '',
          rules: [],
        }),
      ),
    ).toBeNull();
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({
          defaultHomePath: '/portal',
          rules: [
            {
              name: '指定用户 alice',
              homePath: '/dsh/console',
              users: ['alice'],
            },
            {
              name: '运营主管',
              homePath: '/dsh/console',
              posts: ['manager'],
              roles: ['dsh_ops'],
            },
            {
              name: '总部运营',
              homePath: '/dsh/console',
              depts: ['hq'],
              roles: ['dsh_ops'],
            },
            {
              name: '运营角色',
              homePath: '/dsh/console',
              roles: ['dsh_ops'],
            },
          ],
        }),
      ),
    ).toBeNull();
  });

  it('rejects malformed payloads', () => {
    expect(validateHomePathConfigPayload('{bad')).toEqual({
      type: 'jsonInvalid',
    });
    expect(validateHomePathConfigPayload('[]')).toEqual({
      type: 'objectRequired',
    });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({ defaultHomePath: 'https://evil.example', rules: [] }),
      ),
    ).toEqual({ type: 'defaultHomePathInvalid' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({ defaultHomePath: '//evil.example', rules: [] }),
      ),
    ).toEqual({ type: 'defaultHomePathInvalid' });
    expect(
      validateHomePathConfigPayload(JSON.stringify({ rules: {} })),
    ).toEqual({ type: 'rulesArrayInvalid' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({ rules: ['not-an-object'] }),
      ),
    ).toEqual({ index: 0, type: 'ruleInvalid' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({
          rules: [
            { homePath: '/ok', roles: ['a'] },
            { homePath: '//evil', roles: ['b'] },
          ],
        }),
      ),
    ).toEqual({ index: 1, type: 'homePathInvalid' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({ rules: [{ roles: ['a'] }] }),
      ),
    ).toEqual({ index: 0, type: 'homePathInvalid' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({ rules: [{ homePath: '/ok' }] }),
      ),
    ).toEqual({ index: 0, type: 'selectorRequired' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({
          rules: [{ homePath: '/ok', roles: ['  '], users: [] }],
        }),
      ),
    ).toEqual({ index: 0, type: 'selectorRequired' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({ rules: [{ homePath: '/ok', roles: ['a', 1] }] }),
      ),
    ).toEqual({ field: 'roles', index: 0, type: 'listInvalid' });
    expect(
      validateHomePathConfigPayload(
        JSON.stringify({
          rules: [
            { homePath: '/ok', roles: ['a'] },
            { homePath: '/ok', roles: 'dsh_ops' },
          ],
        }),
      ),
    ).toEqual({ field: 'roles', index: 1, type: 'listInvalid' });
  });

  it('serializes rules normalized by tier order', () => {
    const serialized = serializeHomePathConfigModel({
      defaultHomePath: ' /portal ',
      rules: [
        { ...createHomePathRule(), homePath: '/r1', roles: ['b', ' a '] },
        { ...createHomePathRule(), homePath: '/d1', depts: ['hq'] },
        { ...createHomePathRule(), homePath: '/u1', users: ['alice'] },
        { ...createHomePathRule(), homePath: '/p1', posts: ['manager'] },
        { ...createHomePathRule(), homePath: '/r2', roles: ['a'] },
        { ...createHomePathRule(), homePath: '/u2', users: ['bob'] },
        { ...createHomePathRule(), homePath: '/none' },
      ],
    });
    const parsed = JSON.parse(serialized);
    expect(parsed.defaultHomePath).toBe('/portal');
    expect(parsed.rules.map((rule: any) => rule.homePath)).toEqual([
      '/u1',
      '/u2',
      '/p1',
      '/d1',
      '/r1',
      '/r2',
      '/none',
    ]);
    expect(parsed.rules[4].roles).toEqual(['b', 'a']);
  });

  it('parses tolerantly and falls back to defaults', () => {
    expect(parseHomePathConfigModel('{bad')).toEqual(
      createDefaultHomePathConfig(),
    );
    expect(parseHomePathConfigModel(undefined)).toEqual(
      createDefaultHomePathConfig(),
    );
    const parsed = parseHomePathConfigModel(
      JSON.stringify({
        defaultHomePath: ' /portal ',
        rules: [
          {
            name: ' role rule ',
            homePath: ' /dsh/console ',
            roles: [' dsh_ops ', 1, ''],
            users: 'not-array',
          },
          'not-an-object',
        ],
      }),
    );
    expect(parsed).toEqual({
      defaultHomePath: '/portal',
      rules: [
        {
          name: 'role rule',
          homePath: '/dsh/console',
          users: [],
          posts: [],
          depts: [],
          roles: ['dsh_ops'],
        },
      ],
    });
  });
});
