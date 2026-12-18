import type { Recordable, UserInfo } from '@vben/types';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';

import { getAccessCodesApi, getUserInfoApi, loginApi, logoutApi } from '#/api';
import { $t } from '#/locales';

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();

  const loginLoading = ref(false);

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    let userInfo: null | UserInfo = null;
    try {
      loginLoading.value = true;
      const { token, refreshToken, mustChangePwd, pwdExpired, warnExpire } =
        await loginApi(params);
      const accessToken = token;
      // 如果成功获取到 accessToken
      if (accessToken) {
        accessStore.setAccessToken(accessToken);
        // UC-0113：登录即签发 refresh 凭证，落库供后续 /sys/refreshToken 全量轮转
        accessStore.setRefreshToken(refreshToken);

        // 获取用户信息并存储到 accessStore 中
        const [fetchUserInfoResult, accessCodes] = await Promise.all([
          fetchUserInfo(),
          getAccessCodesApi(),
        ]);

        userInfo = fetchUserInfoResult;
        const infoAny = userInfo as any;
        // 口令安全：/sys/user/info 随带三字段；登录响应兜底补齐
        if (infoAny.mustChangePwd === undefined) {
          infoAny.mustChangePwd = Boolean(mustChangePwd);
        }
        if (infoAny.pwdExpired === undefined) {
          infoAny.pwdExpired = Boolean(pwdExpired);
        }
        if (infoAny.warnExpire === undefined) {
          infoAny.warnExpire = warnExpire ?? null;
        }

        userStore.setUserInfo(userInfo);
        accessStore.setAccessCodes(accessCodes);
        userStore.setAccessCodes(accessCodes);
        const forced = Boolean(infoAny.mustChangePwd || infoAny.pwdExpired);
        const warnDays = Number(infoAny.warnExpire ?? 0);
        if (!forced && warnDays > 0) {
          notification.warning({
            description: $t('sys.forcePwd.warnDesc', { days: warnDays }),
            duration: 5,
            message: $t('sys.forcePwd.warnTitle'),
          });
        }
        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else if (onSuccess) {
          await onSuccess?.();
        } else if (forced) {
          await router.push('/sys/force-update-password');
        } else {
          await router.push(
            userInfo.homePath || preferences.app.defaultHomePath,
          );
        }

        if (userInfo?.realName) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.realName}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    // token 已失效/已清空时没有服务端会话可注销，跳过可避免过期响应的登出自循环
    if (accessStore.accessToken) {
      try {
        await logoutApi();
      } catch {
        // 不做任何处理
      }
    }
    resetAllStores();
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  async function fetchUserInfo() {
    const userInfo = await getUserInfoApi();
    userStore.setUserInfo(userInfo);
    accessStore.setPlayer(userInfo.ext?.isPlayer || false);
    return userInfo;
  }
  async function fetchAccessCodes() {
    const accessCodes: Array<string> = await getAccessCodesApi();
    accessStore.setAccessCodes(accessCodes);
    return accessCodes;
  }
  function $reset() {
    loginLoading.value = false;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    fetchAccessCodes,
    logout,
  };
});
