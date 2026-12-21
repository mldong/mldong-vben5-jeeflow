import { baseRequestClient, requestClient } from '#/api/request';

/**
 * 分页查询参数配置列表
 * @param data
 */
export async function sysConfigPage(data: any) {
  return requestClient.post<any>('/sys/config/page', data);
}
/**
 * 添加参数配置
 * @param data 参数
 */
export async function sysConfigSave(data: any) {
  return requestClient.post('/sys/config/save', data);
}
/**
 * 修改参数配置
 * @param data 参数
 */
export async function sysConfigUpdate(data: any) {
  return requestClient.post('/sys/config/update', data);
}
/**
 * 删除参数配置
 * @param data 参数
 */
export async function sysConfigRemove(data: any) {
  return requestClient.post('/sys/config/remove', data);
}
/**
 * 参数配置详情
 * @param data 参数
 */
export async function sysConfigDetail(data: any) {
  return requestClient.post('/sys/config/detail', data);
}
/**
 * 单配置详情（动态菜单 single 组件使用，按配置编码）
 */
export async function sysConfigSingleDetail(data: { code: string }) {
  return requestClient.post<any>('/sys/config/singleDetail', data);
}
/**
 * 更新单配置内容（仅 content）
 */
export async function sysConfigSingleUpdate(data: {
  code: string;
  content: string;
}) {
  return requestClient.post('/sys/config/singleUpdate', data);
}

/**
 * 免登录公开配置（PUBLIC 前缀键值映射；启动期站点信息读取用，带 2.5s 超时）
 */
export async function sysConfigPublic() {
  let response: any;
  try {
    response = await baseRequestClient.post(
      '/sys/config/public',
      {},
      {
        timeout: 2500,
      },
    );
  } catch (error: any) {
    const body = error?.data ?? error?.response?.data ?? error;
    throw new Error(body?.msg || '加载站点信息配置失败', { cause: error });
  }
  const body = response?.data ?? response;
  if (!body || body.code !== 0) {
    throw new Error(body?.msg || '加载站点信息配置失败');
  }
  return (body.data ?? {}) as Record<string, string>;
}
