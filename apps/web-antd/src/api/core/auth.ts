import { useAccessStore } from '@vben/stores';

import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    userName?: string;
  }

  /**
   * 登录/刷新接口返回值（UC-0113 全量轮转，登录与 refresh 同结构）
   */
  export interface TokenResult {
    mustChangePwd?: boolean;
    pwdExpired?: boolean;
    refreshToken: string;
    token: string;
    userId?: number | string;
    warnExpire?: null | number;
  }

  /** 登录接口返回值 */
  export type LoginResult = TokenResult;

  export type RefreshTokenResult = TokenResult;

  /** 单点登录取票返回值 */
  export interface SsoTicketResult {
    ticket: string;
    url: string;
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/sys/login', data);
}

/**
 * 刷新token（UC-0113 全量轮转：带当前 refreshToken 换新 (token, refreshToken) 对）
 */
export async function refreshTokenApi() {
  const accessStore = useAccessStore();
  return requestClient.post<AuthApi.RefreshTokenResult>('/sys/refreshToken', {
    refreshToken: accessStore.refreshToken,
  });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return requestClient.post('/sys/logout');
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.post<string[]>('/sys/user/permCode');
}
/**
 * 图片验证码
 */
export async function captcha(data: any) {
  return requestClient.post('/sys/captcha', data);
}
/**
 * 获取登录图片验证码是否启用标识
 */
export async function getCaptchaOpenFlag() {
  return requestClient.post('/sys/getCaptchaOpenFlag');
}

/**
 * 获取sm2公钥
 */
export async function getSm2PublicKey() {
  return requestClient.post(
    '/sys/getSm2PublicKey',
    {},
    { responseReturn: 'body' },
  );
}

/**
 * 单点登录取票（需登录；返回一次性 ticket 与接收方完整跳转地址）
 */
export async function getSsoTicketApi(data: {
  redirect?: string;
  target: string;
}) {
  return requestClient.post<AuthApi.SsoTicketResult>('/sys/sso/ticket', data);
}

/**
 * 单点登录换票（走 baseRequestClient：不带旧 token，也不触发 requestClient 的 401/刷新拦截）
 * 后端业务失败也是 HTTP 200，必须读取响应体 code。
 */
export async function exchangeSsoTicketApi(data: { ticket: string }) {
  let response: any;
  try {
    response = await baseRequestClient.post('/sys/sso/exchange', data);
  } catch (error: any) {
    const body = error?.data ?? error?.response?.data ?? error;
    throw new Error(body?.msg || '单点登录失败，请从来源系统重新发起', {
      cause: error,
    });
  }
  const body = response?.data ?? response;
  if (body?.code !== 0 || !body?.data) {
    throw new Error(body?.msg || '单点登录失败，请从来源系统重新发起');
  }
  return body.data as AuthApi.LoginResult;
}
