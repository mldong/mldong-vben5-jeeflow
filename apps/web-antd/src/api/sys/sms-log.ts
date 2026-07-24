import { requestClient } from '#/api/request';

/**
 * 分页查询短信发送日志列表
 * @param data
 */
export async function sysSmsLogPage(data: any) {
  return requestClient.post<any>('/sys/smsLog/page', data);
}
/**
 * 添加短信发送日志
 * @param data 参数
 */
export async function sysSmsLogSave(data: any) {
  return requestClient.post('/sys/smsLog/save', data);
}
/**
 * 修改短信发送日志
 * @param data 参数
 */
export async function sysSmsLogUpdate(data: any) {
  return requestClient.post('/sys/smsLog/update', data);
}
/**
 * 删除短信发送日志
 * @param data 参数
 */
export async function sysSmsLogRemove(data: any) {
  return requestClient.post('/sys/smsLog/remove', data);
}
/**
 * 短信发送日志
 * @param data 参数
 */
export async function sysSmsLogDetail(data: any) {
  return requestClient.post('/sys/smsLog/detail', data);
}
