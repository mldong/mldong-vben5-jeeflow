import { describe, expect, it } from 'vitest';

import { isUserInScope, resolveUserScope } from './user-scope';

const tree = [
  { id: '1', children: [{ id: '2', children: [{ id: '3' }] }] },
  { id: '4' },
];

describe('user scope', () => {
  it('keeps all users unrestricted by default', () => {
    expect(resolveUserScope(undefined, '1', tree)).toEqual({
      deptIds: [],
      restricted: false,
      userIds: [],
      missingCurrentDept: false,
    });
  });

  it('resolves current department and descendants', () => {
    expect(
      resolveUserScope({ type: 'CURRENT_DEPT' }, '2', tree).deptIds,
    ).toEqual(['2']);
    expect(
      resolveUserScope({ type: 'CURRENT_DEPT_AND_CHILDREN' }, '1', tree)
        .deptIds,
    ).toEqual(['1', '2', '3']);
  });

  it('resolves specified departments and users', () => {
    expect(
      resolveUserScope(
        { type: 'SPECIFIED_DEPT', deptIds: ['4'] },
        undefined,
        tree,
      ),
    ).toMatchObject({
      deptIds: ['4'],
      restricted: true,
    });
    expect(
      resolveUserScope(
        { type: 'SPECIFIED_USER', userIds: ['u1'] },
        undefined,
        tree,
      ),
    ).toMatchObject({
      userIds: ['u1'],
      restricted: true,
    });
  });

  it('does not fall back to all users when current department is missing', () => {
    const scope = resolveUserScope({ type: 'CURRENT_DEPT' }, undefined, tree);
    expect(scope.missingCurrentDept).toBe(true);
    expect(scope.restricted).toBe(true);
    expect(isUserInScope({ id: 'u1', deptId: '1' }, scope)).toBe(false);
  });

  it('filters users by department and whitelist', () => {
    const deptScope = resolveUserScope(
      { type: 'SPECIFIED_DEPT', deptIds: ['2'] },
      undefined,
      tree,
    );
    expect(isUserInScope({ id: 'u1', deptId: '2' }, deptScope)).toBe(true);
    expect(isUserInScope({ id: 'u2', deptId: '4' }, deptScope)).toBe(false);

    const userScope = resolveUserScope(
      { type: 'SPECIFIED_USER', userIds: ['u2'] },
      undefined,
      tree,
    );
    expect(isUserInScope({ id: 'u2', deptId: '4' }, userScope)).toBe(true);
    expect(isUserInScope({ id: 'u1', deptId: '2' }, userScope)).toBe(false);
  });
});
