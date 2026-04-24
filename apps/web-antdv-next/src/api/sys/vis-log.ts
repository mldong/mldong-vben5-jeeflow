import { requestClient } from '#/api/request';

/**
 * 分页查询系统访问日志表列表
 * @param data
 */
export async function sysVisLogPage(data: any) {
  return requestClient.post<any>('/sys/visLog/page', data);
}
/**
 * 添加系统访问日志表
 * @param data 参数
 */
export async function sysVisLogSave(data: any) {
  return requestClient.post('/sys/visLog/save', data);
}
/**
 * 修改系统访问日志表
 * @param data 参数
 */
export async function sysVisLogUpdate(data: any) {
  return requestClient.post('/sys/visLog/update', data);
}
/**
 * 删除系统访问日志表
 * @param data 参数
 */
export async function sysVisLogRemove(data: any) {
  return requestClient.post('/sys/visLog/remove', data);
}
/**
 * 系统访问日志表
 * @param data 参数
 */
export async function sysVisLogDetail(data: any) {
  return requestClient.post('/sys/visLog/detail', data);
}
