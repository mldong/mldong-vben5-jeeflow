import { requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    userName?: string;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    token: string;
  }

  export interface RefreshTokenResult {
    data: string;
    status: number;
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/sys/login', data);
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return requestClient.post<AuthApi.RefreshTokenResult>('/sys/refreshToken');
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
