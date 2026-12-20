<script setup lang="ts">
import { computed } from 'vue';

import Select from './select.vue';

const props = defineProps<{
  value?: Array<number | string> | number | string;
}>();

// 复选值可能是数组，也可能是落库后的逗号串
const values = computed(() => {
  if (props.value === undefined || props.value === null || props.value === '') {
    return [];
  }
  return Array.isArray(props.value)
    ? props.value
    : String(props.value).split(',');
});
</script>
<template>
  <Select :value="values" join=", " />
</template>
