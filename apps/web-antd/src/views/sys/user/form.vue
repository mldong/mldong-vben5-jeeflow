<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter';

const record = ref();
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    record.value = isOpen ? modalApi.getData() : null;
  },
});
const [UserForm] = useVbenForm({
  showDefaultActions: false,
  schema: [
    {
      fieldName: 'userName',
      label: '用户名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入用户名',
      },
    },
  ],
});
defineExpose(modalApi);
</script>
<template>
  <Modal class="w-[600px]" title="添加用户">
    <UserForm />
  </Modal>
</template>
