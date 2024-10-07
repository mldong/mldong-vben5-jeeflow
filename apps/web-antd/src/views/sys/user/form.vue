<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

const record = ref();
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    record.value = isOpen ? modalApi.getData() : null;
  },
});
defineExpose(modalApi);
</script>
<template>
  <Modal class="w-[600px]" title="添加用户"> 添加用户表单 {{ record }}</Modal>
</template>
