<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { grantRole } from '#/api/sys/user';

const record = ref();
const gridApi = ref();
const formSchamas: VbenFormProps = {
  schema: [
    {
      fieldName: 'userId',
      label: $t('sys.user.userId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['userId'],
      },
    },
    {
      fieldName: 'roleIdList',
      label: $t('sys.user.selectRole'),
      component: 'ApiCheckboxClassGroup',
      componentProps: () => {
        return {
          placeholder: $t('sys.user.rolePlaceholder'),
          allowClear: true,
          api: '/sys/role/select',
        };
      },
      formItemClass: 'col-span-12',
    },
  ],
};
const [GrantRoleForm, formApi] = useVbenForm({
  showDefaultActions: false,
  ...formSchamas,
});
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    record.value = isOpen ? modalApi.getData()?.record : {};
    gridApi.value = isOpen ? modalApi.getData()?.gridApi : null;
    formApi.setValues({
      userId: record.value.id,
      roleIdList: record.value.roleIds ? record.value.roleIds.split(',') : [],
    });
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        grantRole(values)
          .then(() => {
            message.success($t('common.saveSuccess'));
            gridApi.value.reload();
            modalApi.close();
          })
          .finally(() => {
            modalApi.setState({ loading: false, confirmLoading: false });
          });
      }
    });
  },
});
defineExpose(modalApi);
</script>
<template>
  <Modal class="w-[60%]" :title="$t('sys.user.grantRole')">
    <GrantRoleForm />
  </Modal>
</template>
