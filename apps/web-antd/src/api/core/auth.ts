import { useAccessStore } from '@vben/stores';

import { requestClient } from '#/api/request';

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
    refreshToken: string;
    token: string;
    userId?: number | string;
  }

  /** 登录接口返回值 */
  export type LoginResult = TokenResult;

  export type RefreshTokenResult = TokenResult;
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
