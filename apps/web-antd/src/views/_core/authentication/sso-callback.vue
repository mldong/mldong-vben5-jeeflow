<script lang="ts" setup>
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { message, Modal, Spin } from 'ant-design-vue';

import { exchangeSsoTicketApi } from '#/api/core/auth';
import { baseRequestClient } from '#/api/request';
import { $t } from '#/locales';

const route = useRoute();
const router = useRouter();
const accessStore = useAccessStore();
const userStore = useUserStore();

function getUserId(user: any): string {
  if (!user) {
    return '';
  }
  if (user.id !== undefined && user.id !== null) {
    return String(user.id);
  }
  if (user.userId !== undefined && user.userId !== null) {
    return String(user.userId);
  }
  return '';
}

function getUserDisplayName(user: any): string {
  if (!user) {
    return '';
  }
  return String(
    user.realName || user.userName || user.username || user.nickName || '',
  );
}

function resolveRedirect(): string {
  const raw = route.query.redirect;
  const redirect = Array.isArray(raw) ? raw[0] : raw;
  if (typeof redirect !== 'string') {
    return preferences.app.defaultHomePath;
  }
  const invalid =
    !redirect.startsWith('/') ||
    redirect.startsWith('//') ||
    redirect.includes('\\') ||
    redirect.includes('\r') ||
    redirect.includes('\n') ||
    redirect.startsWith('/auth/sso') ||
    redirect.startsWith('/auth/callback');
  return invalid ? preferences.app.defaultHomePath : redirect;
}

function hardRedirect(path: string) {
  if (import.meta.env.VITE_ROUTER_HISTORY === 'hash') {
    const base = import.meta.env.VITE_BASE || '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    window.location.replace(`${normalizedBase}#${path}`);
  } else {
    window.location.replace(path);
  }
}

function confirmSwitch(displayName: string): Promise<boolean> {
  return new Promise((resolve) => {
    Modal.confirm({
      cancelText: $t('sys.sso.cancel'),
      content: $t('sys.sso.switchConfirm', { name: displayName }),
      okText: $t('sys.sso.confirm'),
      onCancel: () => resolve(false),
      onOk: () => resolve(true),
      title: $t('sys.sso.switchTitle'),
    });
  });
}

async function handleFailure(errorText?: string) {
  if (errorText) {
    message.error(errorText);
  }
  resetAllStores();
  accessStore.setAccessToken(null);
  accessStore.setRefreshToken(null);
  await router.replace({ name: 'Login' });
}

async function resolveOldUser(previousToken: null | string) {
  if (!previousToken) {
    return null;
  }
  if (userStore.userInfo) {
    return userStore.userInfo;
  }
  try {
    const response: any = await baseRequestClient.post(
      '/sys/user/info',
      {},
      { headers: { Authorization: `Bearer ${previousToken}` } },
    );
    const body = response?.data ?? response;
    if (body?.code === 0 && body?.data) {
      return body.data;
    }
  } catch {
    // 旧会话信息拿不到时按无法确认旧账号处理
  }
  return null;
}

onMounted(async () => {
  const ticketRaw = route.query.ticket;
  const ticket = Array.isArray(ticketRaw) ? ticketRaw[0] : ticketRaw;
  if (!ticket || typeof ticket !== 'string') {
    await handleFailure($t('sys.sso.ticketMissing'));
    return;
  }

  const previousToken = accessStore.accessToken;
  const oldUser = await resolveOldUser(previousToken);
  const oldUserId = getUserId(oldUser);
  const oldDisplayName =
    getUserDisplayName(oldUser) || $t('sys.sso.currentAccount');

  let result: any;
  try {
    result = await exchangeSsoTicketApi({ ticket });
  } catch (error: any) {
    await handleFailure(error?.message || $t('sys.sso.exchangeFailed'));
    return;
  }
  if (!result?.token) {
    await handleFailure($t('sys.sso.exchangeFailed'));
    return;
  }

  const newUserId =
    result?.userId === undefined || result?.userId === null
      ? ''
      : String(result.userId);

  if (previousToken) {
    const sameAccount =
      oldUserId !== '' && newUserId !== '' && oldUserId === newUserId;
    if (!sameAccount) {
      const confirmed = await confirmSwitch(oldDisplayName);
      if (!confirmed) {
        await router.replace(preferences.app.defaultHomePath);
        return;
      }
    }
  }

  accessStore.setAccessToken(result.token);
  accessStore.setRefreshToken(result.refreshToken ?? null);
  hardRedirect(resolveRedirect());
});
</script>

<template>
  <div class="flex h-full w-full items-center justify-center">
    <Spin :tip="$t('sys.sso.processing')" />
  </div>
</template>
