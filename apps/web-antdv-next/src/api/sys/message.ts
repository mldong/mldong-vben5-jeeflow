import { requestClient } from '#/api/request';

/**
 * 分页查询站内消息列表
 * @param data
 */
export async function sysMessagePage(data: any) {
  return requestClient.post<any>('/sys/message/page', data);
}

/**
 * 设置已读
 * @param data
 */
export async function sysMessageSetRead(data: any) {
  return requestClient.post<any>('/sys/message/setRead', data);
}

/**
 * 删除站内消息
 * @param data
 */
export async function sysMessageRemove(data: any) {
  return requestClient.post<any>('/sys/message/remove', data);
}
/**
 * 参数站内消息详情
 * @param data 参数
 */
export async function sysMessageDetail(data: any) {
  return requestClient.post('/sys/message/detail', data);
}
/**
 * 添加站内消息
 * @param data 参数
 */
export async function sysMessageSave(data: any) {
  return requestClient.post('/sys/message/save', data);
}
/**
 * 修改站内消息
 * @param data 参数
 */
export async function sysMessageUpdate(data: any) {
  return requestClient.post('/sys/message/update', data);
}
