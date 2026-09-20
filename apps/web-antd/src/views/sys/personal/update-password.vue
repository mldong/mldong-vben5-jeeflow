<script setup lang="ts">
import { h, ref } from 'vue';

import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenForm, z } from '#/adapter/form';
import { updatePwd } from '#/api/sys/user';

const loading = ref<boolean>(false);

const [BasicForm, formApi] = useVbenForm({
  wrapperClass: 'grid-cols-1 w-[60%]', // 24栅格,
  commonConfig: {
    formItemClass: 'col-span-1',
    labelWidth: 100,
  },
  showDefaultActions: false,
  submitButtonOptions: {
    content: $t('sys.personal.changePassword'),
  },
  resetButtonOptions: {
    show: false,
  },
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
      formItemClass: 'col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'newPassword',
      label: $t('sys.personal.newPassword'),
      help: $t('sys.user.passwordHelp'),
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.personal.newPassword'),
        }),
      },
      formItemClass: 'col-span-1',
      rules: z
        .string()
        .regex(/[\w!@#$%^&*]{5,18}/, $t('sys.user.passwordRule')),
    },
    {
      fieldName: 'confirmPassword',
      label: $t('sys.user.confirmPassword'),
      help: $t('sys.user.passwordHelp'),
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.confirmPassword'),
        }),
      },
      formItemClass: 'col-span-1',
      rules: z
        .string()
        .regex(/[\w!@#$%^&*]{5,18}/, $t('sys.user.passwordRule')),
      dependencies: {
        triggerFields: ['confirmPassword'],
        rules: (values) => {
          return z
            .string()
            .regex(/[\w!@#$%^&*]{5,18}/, $t('sys.user.passwordRule'))
            .refine(
              (confirmPassword) => {
                return confirmPassword === values.newPassword;
              },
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
                return $t('sys.personal.changePassword');
              },
            },
          ),
        );
      },
      componentProps: {},
      formItemClass: 'col-span-1',
    },
  ],
});
const handleSubmit = () => {
  formApi.validate().then(async (e: any) => {
    if (e.valid) {
      const values = await formApi.getValues();
      loading.value = true;
      updatePwd(values)
        .then(() => {
          message.success($t('common.saveSuccess'));
          formApi.resetForm();
        })
        .finally(() => {
          loading.value = false;
        });
    }
  });
};
defineExpose({
  getFormApi() {
    return formApi;
  },
});
</script>
<template>
  <BasicForm />
</template>
<style lang="less" scoped></style>
