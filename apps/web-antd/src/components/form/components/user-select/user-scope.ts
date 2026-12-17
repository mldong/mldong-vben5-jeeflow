export type UserScopeType =
  | 'ALL'
  | 'CURRENT_DEPT'
  | 'CURRENT_DEPT_AND_CHILDREN'
  | 'SPECIFIED_DEPT'
  | 'SPECIFIED_USER';

export interface UserScope {
  type?: UserScopeType;
  deptIds?: string[];
  userIds?: string[];
}

export type UserScopeInput = UserScope | UserScopeType;

export function normalizeUserScope(scope?: UserScopeInput): UserScope {
  if (typeof scope !== 'string') return scope || {};
  const valid: UserScopeType[] = [
    'ALL',
    'CURRENT_DEPT',
    'CURRENT_DEPT_AND_CHILDREN',
    'SPECIFIED_DEPT',
    'SPECIFIED_USER',
  ];
  return {
    type: valid.includes(scope as UserScopeType)
      ? (scope as UserScopeType)
      : 'ALL',
  };
}

export interface ResolvedUserScope {
  deptIds: string[];
  restricted: boolean;
  userIds: string[];
  missingCurrentDept: boolean;
}

export interface UserScopeTreeNode {
  children?: UserScopeTreeNode[];
  id: number | string;
}

export function collectDeptIds(
  tree: UserScopeTreeNode[],
  rootId: number | string,
): string[] {
  const target = String(rootId);
  const result: string[] = [];

  const visit = (nodes: UserScopeTreeNode[], matched: boolean) => {
    for (const node of nodes) {
      const current = matched || String(node.id) === target;
      if (current) result.push(String(node.id));
      if (node.children?.length) visit(node.children, current);
    }
  };

  visit(tree, false);
  return result;
}

export function resolveUserScope(
  input: undefined | UserScopeInput,
  currentDeptId: number | string | undefined,
  deptTree: UserScopeTreeNode[],
): ResolvedUserScope {
  const scope = normalizeUserScope(input);
  const type = scope.type || 'ALL';
  if (type === 'ALL') {
    return {
      deptIds: [],
      restricted: false,
      userIds: [],
      missingCurrentDept: false,
    };
  }

  if (type === 'SPECIFIED_USER') {
    return {
      deptIds: [],
      restricted: true,
      userIds: (scope?.userIds || []).map(String),
      missingCurrentDept: false,
    };
  }

  if (type === 'SPECIFIED_DEPT') {
    return {
      deptIds: (scope?.deptIds || []).map(String),
      restricted: true,
      userIds: [],
      missingCurrentDept: false,
    };
  }

  if (
    currentDeptId === undefined ||
    currentDeptId === null ||
    String(currentDeptId) === ''
  ) {
    return {
      deptIds: [],
      restricted: true,
      userIds: [],
      missingCurrentDept: true,
    };
  }

  return {
    deptIds:
      type === 'CURRENT_DEPT_AND_CHILDREN'
        ? collectDeptIds(deptTree, currentDeptId)
        : [String(currentDeptId)],
    restricted: true,
    userIds: [],
    missingCurrentDept: false,
  };
}

export function isUserInScope(
  user: Record<string, any>,
  scope: ResolvedUserScope,
  valueField = 'id',
): boolean {
  if (!scope.restricted) return true;
  const userId = String(user[valueField] ?? user.id ?? '');
  if (scope.userIds.length > 0) return scope.userIds.includes(userId);
  if (scope.deptIds.length === 0) return false;
  return scope.deptIds.includes(String(user.deptId ?? ''));
}
