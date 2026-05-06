<script setup lang="ts">
import { computed } from 'vue';

import { Checkbox } from 'ant-design-vue';

const props = defineProps<{
  value?: boolean;
}>();

// 兼容 v-model:value 规范，空实现不修改
defineEmits<{
  'update:value': [val: boolean];
}>();

const mValue = computed(() => {
  return props.value ?? false;
});
</script>
<template>
  <Checkbox v-model:checked="mValue" :disabled="true">
    <slot></slot>
  </Checkbox>
</template>
