<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { preferences } from '@vben/preferences';
import { useUserStore } from '@vben/stores';

import { Alert, Button, message } from 'ant-design-vue';

import { useVbenForm, z } from '#/adapter/form';
import { updatePwd } from '#/api/sys/user';
import { $t } from '#/locales';
import { useAuthStore } from '#/store';

const authStore = useAuthStore();
const userStore = useUserStore();
const router = useRouter();
const loading = ref<boolean>(false);

const reasonText = computed(() => {
  const info = userStore.userInfo as any;
  if (info?.mustChangePwd) {
    return $t('sys.forcePwd.mustChangeDesc');
  }
  if (info?.pwdExpired) {
    return $t('sys.forcePwd.pwdExpiredDesc');
  }
  return $t('sys.forcePwd.defaultDesc');
});

const [BasicForm, formApi] = useVbenForm({
  wrapperClass: 'grid-cols-1',
  commonConfig: {
    formItemClass: 'col-span-1',
    labelWidth: 100,
  },
  showDefaultActions: false,
  schema: [
    {
      fieldName: 'password',
      label: $t('sys.personal.oldPassword'),
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.personal.oldPassword'),
        }),
      },
      rules: 'required',
    },
    {
      fieldName: 'newPassword',
      label: $t('sys.personal.newPassword'),
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.personal.newPassword'),
        }),
      },
      help: $t('sys.forcePwd.newPasswordHelp'),
      rules: 'required',
    },
    {
      fieldName: 'confirmPassword',
      label: $t('sys.user.confirmPassword'),
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.confirmPassword'),
        }),
      },
      rules: z.string().min(1, $t('sys.user.confirmPasswordMismatch')),
      dependencies: {
        triggerFields: ['confirmPassword'],
        rules: (values) => {
          return z
            .string()
            .min(1, $t('sys.user.confirmPasswordMismatch'))
            .refine(
              (confirmPassword) => confirmPassword === values.newPassword,
              {
                message: $t('sys.user.confirmPasswordMismatch'),
              },
            );
        },
      },
    },
    {
      fieldName: 'btn',
      label: '',
      component: () => {
        return h(
          'div',
          {},
          h(
            Button,
            {
              type: 'primary',
              onClick: handleSubmit.bind(null),
              loading: loading.value,
            },
            {
              default() {
                return $t('sys.forcePwd.submit');
              },
            },
          ),
        );
      },
      componentProps: {},
    },
  ],
});

async function handleLogout() {
  await authStore.logout(false);
}

async function handleSubmit() {
  const { valid } = await formApi.validate();
  if (!valid) {
    return;
  }
  const values = await formApi.getValues();
  loading.value = true;
  try {
    await updatePwd({
      password: values.password,
      newPassword: values.newPassword,
    });
    message.success($t('sys.forcePwd.success'));
    await authStore.fetchUserInfo();
    formApi.resetForm();
    const home =
      (userStore.userInfo as any)?.homePath || preferences.app.defaultHomePath;
    await router.replace(home);
  } catch {
    // 失败提示（PWD_WEAK / PWD_IN_HISTORY 等）由请求层统一直出 msg
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    await authStore.fetchUserInfo();
  } catch {
    // 会话失效由请求层统一处理
  }
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <div
      class="w-full max-w-[560px] rounded-lg border border-border bg-background p-6 shadow-sm"
    >
      <div class="mb-4 flex items-center justify-between">
        <div class="text-lg font-medium">
          {{ $t('sys.forcePwd.title') }}
        </div>
        <Button type="link" size="small" @click="handleLogout">
          {{ $t('sys.forcePwd.logout') }}
        </Button>
      </div>
      <Alert class="mb-4" :message="reasonText" show-icon type="warning" />
      <BasicForm />
    </div>
  </div>
</template>
