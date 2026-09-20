<script setup lang="ts">
import { computed } from 'vue';

import { ProfileNotificationSetting } from '@vben/common-ui';

import { $t } from '#/locales';

const formSchema = computed(() => {
  return [
    {
      value: true,
      fieldName: 'accountPassword',
      label: $t('profile.security.accountPassword'),
      description: $t('profile.notification.accountPasswordDesc'),
    },
    {
      value: true,
      fieldName: 'systemMessage',
      label: $t('profile.notification.systemMessage'),
      description: $t('profile.notification.notifyDesc', {
        field: $t('profile.notification.systemMessage'),
      }),
    },
    {
      value: true,
      fieldName: 'todoTask',
      label: $t('profile.notification.todoTask'),
      description: $t('profile.notification.notifyDesc', {
        field: $t('profile.notification.todoTask'),
      }),
    },
  ];
});
</script>
<template>
  <ProfileNotificationSetting :form-schema="formSchema" />
</template>
