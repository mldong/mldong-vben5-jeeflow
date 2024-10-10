<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter';

import { formSchamas } from './schemas';

const record = ref();

const [UserForm, formApi] = useVbenForm({
  showDefaultActions: false,
  ...formSchamas,
});
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    record.value = isOpen ? modalApi.getData() : null;
    formApi.setValues(record.value);
  },
  onConfirm() {
    formApi.getValues().then((values) => {
      console.error(values);
    });
  },
});
defineExpose(modalApi);
</script>
<template>
  <Modal class="w-[60%]" title="添加用户">
    <UserForm />
  </Modal>
</template>
