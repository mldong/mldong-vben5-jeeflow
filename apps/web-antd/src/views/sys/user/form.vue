<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui';

const [Modal, modalApi] = useVbenModal();
defineExpose(modalApi);
</script>
<template>
  <Modal class="w-[600px]" title="添加用户"> 添加用户表单 </Modal>
</template>
