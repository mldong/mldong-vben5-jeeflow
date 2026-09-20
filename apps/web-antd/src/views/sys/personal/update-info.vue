<script setup lang="ts">
import { h, onMounted, ref } from 'vue';

import { $t } from '@vben/locales';
import { useUserStore } from '@vben/stores';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { updateInfo } from '#/api/sys/user';

const userStore = useUserStore();
const loading = ref<boolean>(false);

const [BasicForm, formApi] = useVbenForm({
  wrapperClass: 'grid-cols-1 w-[50%]', // 24栅格,
  commonConfig: {
    formItemClass: 'col-span-1',
    labelWidth: 60,
  },
  showDefaultActions: false,
  submitButtonOptions: {
    content: $t('sys.personal.updateInfo'),
  },
  resetButtonOptions: {
    show: false,
  },
  schema: [
    {
      fieldName: 'realName',
      label: $t('sys.user.realName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.realName'),
        }),
      },
      formItemClass: 'col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'sex',
      label: $t('sys.user.sex'),
      component: 'ApiDict',
      defaultValue: 3,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.user.sex'),
        }),
        code: 'sex',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'nickName',
      label: $t('sys.user.nickName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.nickName'),
        }),
      },
      formItemClass: 'col-span-1',
    },
    {
      fieldName: 'email',
      label: $t('sys.user.email'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.email'),
        }),
      },
      formItemClass: 'col-span-1',
    },
    {
      fieldName: 'tel',
      label: $t('sys.personal.phone'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.personal.phone'),
        }),
      },
      formItemClass: 'col-span-1',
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
                return $t('sys.personal.updateInfo');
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
      updateInfo(values)
        .then(() => {
          message.success($t('common.saveSuccess'));
          userStore.setUserInfo({
            ...userStore.userInfo,
            ...values,
          } as any);
        })
        .finally(() => {
          loading.value = false;
        });
    }
  });
};
onMounted(() => {
  formApi.setValues(userStore.userInfo || {});
});
</script>
<template>
  <BasicForm />
</template>
<style lang="less" scoped></style>
