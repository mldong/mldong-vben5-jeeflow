import { requestClient } from '#/api/request';

/**
 * 分页查询用户列表
 * @param data
 */
export async function sysUserPage(data: any) {
  return requestClient.post<any>('/sys/user/page', data);
}
/**
 * 删除用户
 * @param data 参数
 */
export async function sysUserRemove(data: any) {
  return requestClient.post('/sys/user/remove', data);
}

/**
 * 重置密码
 * @param data 参数
 */
export async function resetPassword(data: any) {
  return requestClient.post('/sys/user/resetPassword', data);
}
