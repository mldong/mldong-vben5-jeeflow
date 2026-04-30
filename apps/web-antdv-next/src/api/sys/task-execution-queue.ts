import { requestClient } from '#/api/request';

/**
 * 分页查询待执行任务队列列表
 * @param data
 */
export async function sysTaskExecutionQueuePage(data: any) {
  return requestClient.post<any>('/sys/taskExecutionQueue/page', data);
}
/**
 * 添加待执行任务队列
 * @param data 参数
 */
export async function sysTaskExecutionQueueSave(data: any) {
  return requestClient.post('/sys/taskExecutionQueue/save', data);
}
/**
 * 修改待执行任务队列
 * @param data 参数
 */
export async function sysTaskExecutionQueueUpdate(data: any) {
  return requestClient.post('/sys/taskExecutionQueue/update', data);
}
/**
 * 删除待执行任务队列
 * @param data 参数
 */
export async function sysTaskExecutionQueueRemove(data: any) {
  return requestClient.post('/sys/taskExecutionQueue/remove', data);
}
/**
 * 待执行任务队列
 * @param data 参数
 */
export async function sysTaskExecutionQueueDetail(data: any) {
  return requestClient.post('/sys/taskExecutionQueue/detail', data);
}

/**
 * 分页查询已完成任务的历史归档列表
 * @param data
 */
export async function sysTaskExecutionHistoryPage(data: any) {
  return requestClient.post<any>('/sys/taskExecutionHistory/page', data);
}
/**
 * 已完成任务的历史归档
 * @param data 参数
 */
export async function sysTaskExecutionHistoryDetail(data: any) {
  return requestClient.post('/sys/taskExecutionHistory/detail', data);
}
/**
 * 删除已完成任务的历史归档
 * @param data 参数
 */
export async function sysTaskExecutionHistoryRemove(data: any) {
  return requestClient.post('/sys/taskExecutionHistory/remove', data);
}

/**
 * 取消任务
 * @param data 参数
 */
export async function cancelTask(data: any) {
  return requestClient.post('/sys/taskExecutionQueue/cancelTask', data);
}
/**
 * 恢复到任务队列
 * @param data 参数
 */
export async function restoreTaskFromHistory(data: any) {
  return requestClient.post('/sys/taskExecutionHistory/restore', data);
}
