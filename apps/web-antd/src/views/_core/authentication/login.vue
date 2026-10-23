<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';

import { computed, markRaw, ref } from 'vue';

import { AuthenticationLogin, ImageCaptcha, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { captcha, getCaptchaOpenFlag, getSm2PublicKey } from '#/api/core';
import { useAuthStore } from '#/store';
import { sm2Encrypt } from '#/util/crypto-tool';

defineOptions({ name: 'Login' });
const authStore = useAuthStore();
const captchaFlag = ref(true);
const imageCaptchaRef = ref();
getCaptchaOpenFlag().then((res: any) => {
  // 判断是否启用图验证码
  captchaFlag.value = res.flag;
  if (captchaFlag.value) {
    imageCaptchaRef.value?.refresh();
  }
});
const sm2PublicKey = ref('');
const sm2Mode = ref<0 | 1>(1);
const sm2KeyReady =
  import.meta.env.VITE_APP_SM2_ENCRYPT === 'true'
    ? getSm2PublicKey()
        .then((res: any) => {
          if (res?.code === 0) {
            sm2PublicKey.value = res.data.publicKey;
            if (res.data.mode === 0) {
              sm2Mode.value = 0;
            }
          }
        })
        .catch(() => {})
    : null;

const defaultUserName = ['development', 'mock'].includes(import.meta.env.MODE)
  ? 'admin'
  : '';
const defaultPassword = ['development', 'mock'].includes(import.meta.env.MODE)
  ? '123456'
  : '';
const defaultCode = ['development', 'mock'].includes(import.meta.env.MODE)
  ? '8888'
  : '';
const formSchema = computed((): VbenFormSchema[] => {
  return captchaFlag.value
    ? [
        {
          component: 'VbenInput',
          defaultValue: defaultUserName,
          componentProps: {
            placeholder: $t('authentication.usernameTip'),
          },
          fieldName: 'userName',
          label: $t('authentication.username'),
          rules: z
            .string()
            .min(1, { message: $t('authentication.usernameTip') }),
          formItemClass: 'col-span-12',
        },
        {
          component: 'VbenInputPassword',
          defaultValue: defaultPassword,
          componentProps: {
            placeholder: $t('authentication.password'),
          },
          fieldName: 'password',
          label: $t('authentication.password'),
          rules: z
            .string()
            .min(1, { message: $t('authentication.passwordTip') }),
          formItemClass: 'col-span-12',
        },
        {
          component: 'VbenInput',
          defaultValue: defaultCode,
          componentProps: {
            placeholder: $t('authentication.imageCaptchaTip'),
          },
          formItemClass: 'col-span-8',
          fieldName: 'code',
          label: $t('authentication.code'),
          rules: z
            .string()
            .min(1, { message: $t('authentication.imageCaptchaTip') }),
        },
        {
          component: markRaw(ImageCaptcha),
          fieldName: 'uuid',
          componentProps: {
            api: captcha,
            uuidField: 'uuid',
            base64Field: 'base64',
            immediate: false,
            onRegister(obj: any) {
              imageCaptchaRef.value = obj;
            },
          },
          formItemClass: 'col-span-4',
        },
      ]
    : [
        {
          component: 'VbenInput',
          defaultValue: defaultUserName,
          componentProps: {
            placeholder: $t('authentication.usernameTip'),
          },
          fieldName: 'userName',
          label: $t('authentication.username'),
          rules: z
            .string()
            .min(1, { message: $t('authentication.usernameTip') }),
          formItemClass: 'col-span-12',
        },
        {
          component: 'VbenInputPassword',
          defaultValue: defaultPassword,
          componentProps: {
            placeholder: $t('authentication.password'),
          },
          fieldName: 'password',
          label: $t('authentication.password'),
          rules: z
            .string()
            .min(1, { message: $t('authentication.passwordTip') }),
          formItemClass: 'col-span-12',
        },
      ];
});
const submitting = ref(false);
const handleSubmit = async (data: any) => {
  if (submitting.value || authStore.loginLoading) {
    return;
  }
  submitting.value = true;
  try {
    await sm2KeyReady;
    if (sm2PublicKey.value) {
      data.password = sm2Encrypt(
        data.password,
        sm2PublicKey.value,
        sm2Mode.value,
      );
    }
    await authStore.authLogin(data).catch(() => {
      if (captchaFlag.value) {
        imageCaptchaRef.value?.refresh();
      }
    });
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <AuthenticationLogin
    :form-schema="formSchema"
    :loading="submitting || authStore.loginLoading"
    :show-code-login="false"
    :show-forget-password="false"
    :show-qrcode-login="false"
    :show-register="false"
    :show-remember-me="false"
    :show-third-party-login="false"
    @submit="handleSubmit"
  />
</template>
