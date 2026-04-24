<script setup lang="ts">
import { AiEditor } from '#/components/form';

defineOptions({
  inheritAttrs: false,
});
defineProps({
  value: {
    type: String,
    default: '',
  },
});
</script>
<template>
  <AiEditor
    v-bind="$attrs"
    :value="value"
    :editor-config="{
      editable: false,
      toolbarKeys: [],
    }"
  />
</template>
<style lang="less" scoped></style>
