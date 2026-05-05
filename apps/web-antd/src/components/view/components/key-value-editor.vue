<script setup lang="ts">
import { computed } from 'vue';

import { Table, TableColumn } from 'ant-design-vue';
// 类型定义
export interface KeyValueItem {
  key: string;
  value: string;
}
const props = defineProps<{
  value?: KeyValueItem[];
}>();

// 兼容 v-model:value 规范，空实现不修改
defineEmits<{
  'update:value': [val: KeyValueItem[]];
}>();

const tableData = computed(() => {
  return props.value ?? [];
});
</script>

<template>
  <div class="w-full">
    <Table
      class="w-full"
      :data-source="tableData"
      :pagination="false"
      size="small"
      bordered
      row-key="key"
    >
      <TableColumn title="键" data-index="key" align="center" />
      <TableColumn title="值" data-index="value" align="center" />
    </Table>
  </div>
</template>

<style scoped></style>
