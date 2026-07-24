import { requestClient } from '#/api/request';

/**
 * 分页查询短信模板列表
 * @param data
 */
export async function sysSmsTemplatePage(data: any) {
  return requestClient.post<any>('/sys/smsTemplate/page', data);
}
/**
 * 添加短信模板
 * @param data 参数
 */
export async function sysSmsTemplateSave(data: any) {
  return requestClient.post('/sys/smsTemplate/save', data);
}
/**
 * 修改短信模板
 * @param data 参数
 */
export async function sysSmsTemplateUpdate(data: any) {
  return requestClient.post('/sys/smsTemplate/update', data);
}
/**
 * 删除短信模板
 * @param data 参数
 */
export async function sysSmsTemplateRemove(data: any) {
  return requestClient.post('/sys/smsTemplate/remove', data);
}
/**
 * 短信模板
 * @param data 参数
 */
export async function sysSmsTemplateDetail(data: any) {
  return requestClient.post('/sys/smsTemplate/detail', data);
}
