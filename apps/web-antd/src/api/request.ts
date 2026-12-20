/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { RequestClientOptions } from '@vben/request';

import { useAppConfig } from '@vben/hooks';
import { preferences } from '@vben/preferences';
import {
  authenticateResponseInterceptor,
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request';
import { useAccessStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { $t } from '#/locales';
import { useAuthStore } from '#/store';

import { refreshTokenApi } from './core';

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

export interface ApiErrorInfo {
  code?: number;
  msg: string;
  status?: number;
  url: string;
}

// 页面可接管某些接口的报错（返回 true 即不弹通用提示），例如表单设计器里配置错误的远程组件接口
const apiErrorHandlers = new Set<(info: ApiErrorInfo) => boolean>();
export const onApiError = (handler: (info: ApiErrorInfo) => boolean) => {
  apiErrorHandlers.add(handler);
  return () => {
    apiErrorHandlers.delete(handler);
  };
};
const claimApiError = (info: ApiErrorInfo) =>
  [...apiErrorHandlers].some((handler) => handler(info));

function createRequestClient(baseURL: string, options?: RequestClientOptions) {
  const client = new RequestClient({
    ...options,
    baseURL,
  });

  // 同一批在途/轮询请求可能同时拿到 99990403：登出与过期提示都只做一次
  let reAuthenticating: null | Promise<void> = null;
  let authExpiredNotified = false;

  /**
   * 重新认证逻辑
   */
  function doReAuthenticate() {
    if (reAuthenticating) return reAuthenticating;
    const accessStore = useAccessStore();
    // 已登出（token 已清空）时不再重复登出，打断过期响应的自循环
    if (!accessStore.accessToken) return Promise.resolve();
    reAuthenticating = (async () => {
      console.warn('Access token or refresh token is invalid or expired. ');
      const authStore = useAuthStore();
      accessStore.setAccessToken(null);
      if (
        preferences.app.loginExpiredMode === 'modal' &&
        accessStore.isAccessChecked
      ) {
        accessStore.setLoginExpired(true);
      } else {
        await authStore.logout();
      }
    })().finally(() => {
      reAuthenticating = null;
    });
    return reAuthenticating;
  }

  /**
   * 刷新token逻辑
   */
  async function doRefreshToken() {
    const accessStore = useAccessStore();
    const resp = await refreshTokenApi();
    // UC-0113 全量轮转：返回全新 (token, refreshToken) 对，旧 access+旧 refresh 已同时失效
    const newToken = resp.token;
    accessStore.setAccessToken(newToken);
    accessStore.setRefreshToken(resp.refreshToken);
    return newToken;
  }

  function formatToken(token: null | string) {
    return token ? `Bearer ${token}` : null;
  }

  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      const accessStore = useAccessStore();
      if (accessStore.accessToken) {
        // 重新登录后允许下一次过期再提示一次
        authExpiredNotified = false;
      }

      config.headers.Authorization = formatToken(accessStore.accessToken);
      config.headers['Accept-Language'] = preferences.app.locale;
      return config;
    },
  });

  // 处理返回的响应数据格式
  client.addResponseInterceptor(
    defaultResponseInterceptor({
      codeField: 'code',
      dataField: 'data',
      successCode: 0,
    }),
  );

  // token过期的处理
  client.addResponseInterceptor(
    authenticateResponseInterceptor({
      client,
      doReAuthenticate,
      doRefreshToken,
      enableRefreshToken: preferences.app.enableRefreshToken,
      formatToken,
    }),
  );

  // 通用的错误处理,如果没有进入上面的错误处理逻辑，就会进入这里
  client.addResponseInterceptor(
    errorMessageResponseInterceptor((msg: string, _error) => {
      const code = _error?.data?.code;
      if (
        code !== 99_990_403 &&
        claimApiError({
          code,
          msg: _error?.data?.msg || msg,
          status: _error?.status,
          url: _error?.config?.url || '',
        })
      ) {
        return;
      }
      if (_error?.status === 500 || _error?.status === 404) {
        message.error($t('common.serverRestarting'));
        return;
      }
      if (
        _error?.config?.responseReturn === 'raw' ||
        _error?.config?.responseReturn === 'body'
      ) {
        return;
      }
      // 这里可以根据业务进行定制,你可以拿到 error 内的信息进行定制化处理，根据不同的 code 做不同的提示，而不是直接使用 message.error 提示 msg
      if (_error?.data?.code === 0) {
        message.error(msg);
      } else if (_error?.data?.code === 99_990_403) {
        // 同一会话的过期响应可能并发到达：只提示一次，重新登录后复位
        if (!authExpiredNotified) {
          authExpiredNotified = true;
          message.error($t('common.loginExpired'));
        }
        doReAuthenticate();
      } else {
        message.error(_error?.data?.msg || msg);
      }
    }),
  );

  return client;
}

export const requestClient = createRequestClient(apiURL, {
  responseReturn: 'data',
});

export const baseRequestClient = new RequestClient({ baseURL: apiURL });
