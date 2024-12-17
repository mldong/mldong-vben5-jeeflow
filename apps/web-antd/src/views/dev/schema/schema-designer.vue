<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { FormDesigner } from '#/components/form-designer';

const record = ref({});
const [Modal, ModalApi] = useVbenModal({
  fullscreen: true,
  footer: false,
  fullscreenButton: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record : {};
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal title="表单设计">
      <FormDesigner :record="record" />
    </Modal>
  </div>
</template>
<style lang="less" scoped></style>
