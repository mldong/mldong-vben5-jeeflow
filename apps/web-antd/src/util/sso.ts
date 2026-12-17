import { getSsoTicketApi } from '#/api/core/auth';

export async function jumpToSso(target: string, redirect = '/') {
  const result = await getSsoTicketApi({ redirect, target });
  if (!result?.url) {
    throw new Error('未获取到单点登录跳转地址');
  }
  window.location.href = result.url;
}
