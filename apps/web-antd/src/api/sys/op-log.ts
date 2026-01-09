import { requestClient } from '#/api/request';

/**
 * 分页查询系统操作日志表列表
 * @param data
 */
export async function sysOpLogPage(data: any) {
  return requestClient.post<any>('/sys/opLog/page', data);
}
/**
 * 添加系统操作日志表
 * @param data 参数
 */
export async function sysOpLogSave(data: any) {
  return requestClient.post('/sys/opLog/save', data);
}
/**
 * 修改系统操作日志表
 * @param data 参数
 */
export async function sysOpLogUpdate(data: any) {
  return requestClient.post('/sys/opLog/update', data);
}
/**
 * 删除系统操作日志表
 * @param data 参数
 */
export async function sysOpLogRemove(data: any) {
  return requestClient.post('/sys/opLog/remove', data);
}
/**
 * 系统操作日志表
 * @param data 参数
 */
export async function sysOpLogDetail(data: any) {
  return requestClient.post('/sys/opLog/detail', data);
}
