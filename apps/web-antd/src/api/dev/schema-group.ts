import { requestClient } from '#/api/request';

/**
 * 分页查询参数配置列表
 * @param data
 */
export async function devSchemaGroupPage(data: any) {
  return requestClient.post<any>('/dev/schemaGroup/page', data);
}
/**
 * 添加参数配置
 * @param data 参数
 */
export async function devSchemaGroupSave(data: any) {
  return requestClient.post('/dev/schemaGroup/save', data);
}
/**
 * 修改参数配置
 * @param data 参数
 */
export async function devSchemaGroupUpdate(data: any) {
  return requestClient.post('/dev/schemaGroup/update', data);
}
/**
 * 删除参数配置
 * @param data 参数
 */
export async function devSchemaGroupRemove(data: any) {
  return requestClient.post('/dev/schemaGroup/remove', data);
}
/**
 * 参数配置详情
 * @param data 参数
 */
export async function devSchemaGroupDetail(data: any) {
  return requestClient.post('/dev/schemaGroup/detail', data);
}
