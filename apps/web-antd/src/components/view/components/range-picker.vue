<!-- RangePickerDisplay.vue -->
<script setup lang="ts">
import { computed } from 'vue';

import dayjs from 'dayjs';

const props = defineProps({
  value: {
    type: Array as () => (null | string)[],
    default: () => [],
  },
  // UI 显示格式，如 'YYYY-MM-DD'
  format: {
    type: String,
    default: 'YYYY-MM-DD',
  },
  // 值的格式（与 RangePicker 的 valueFormat 一致），如 'YYYY-MM-DD HH:mm:ss'
  valueFormat: {
    type: String,
    default: 'YYYY-MM-DD',
  },
  separator: {
    type: String,
    default: ' ~ ',
  },
});

const cValue = computed(() => {
  if (!Array.isArray(props.value) || props.value.length === 0) {
    return '';
  }

  const [start, end] = props.value;

  const formatItem = (val: null | string | undefined): string => {
    if (!val) return '';
    try {
      // 先按 valueFormat 解析，再按 format 输出
      return dayjs(val, props.valueFormat).format(props.format);
    } catch (error) {
      console.warn('RangePickerDisplay: date parse error', val, error);
      return val; // 解析失败则原样返回
    }
  };

  const startStr = formatItem(start);
  const endStr = formatItem(end);

  if (!startStr && !endStr) return '';
  if (!startStr) return endStr;
  if (!endStr) return startStr;

  return `${startStr}${props.separator}${endStr}`;
});
</script>

<template>
  <div>{{ cValue }}</div>
</template>

<style lang="less" scoped></style>
