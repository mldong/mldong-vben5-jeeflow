<script setup lang="ts">
import { computed } from 'vue';

import dayjs from 'dayjs';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  format?: string;
  showTime?: boolean | Record<string, any>;
  value?: any;
}>();

// 落库值是字符串，原样展示；表单内存里的 dayjs/Date 按显示格式输出
const cValue = computed(() => {
  const val = props.value;
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'string' || typeof val === 'number') return val;
  const date = dayjs(val);
  if (!date.isValid()) return String(val);
  return date.format(
    props.format || (props.showTime ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD'),
  );
});
</script>
<template>
  <span>{{ cValue }}</span>
</template>
