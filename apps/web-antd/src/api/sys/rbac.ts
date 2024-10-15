import { requestClient } from '#/api/request';

/**
 * 根据角色ID获取菜单ID集合
 * @param data
 */
export async function roleMenuIds(data: any) {
  return requestClient.post<any>('/sys/rbac/roleMenuIds', data);
}
/**
 * 保存角色菜单关系
 * @param data
 */
export async function saveRoleMenu(data: any) {
  return requestClient.post<any>('/sys/rbac/saveRoleMenu', data);
}
