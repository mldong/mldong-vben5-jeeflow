<script setup lang="ts">
import { computed } from 'vue';

import { Table, TableColumn } from 'ant-design-vue';

import { $t } from '#/locales';

const props = defineProps<{
  value?: Record<string, any>; // 现在是 对象！
}>();

// 空实现，兼容 v-model
defineEmits<{
  'update:value': [val: Record<string, any>];
}>();

// 把对象转成表格数据
const tableData = computed(() => {
  const obj = props.value ?? {};
  if (typeof obj !== 'object') return [];
  return Object.entries(obj).map(([key, value]) => ({
    key,
    value: typeof value === 'object' ? JSON.stringify(value) : value,
  }));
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
      <TableColumn
        :title="$t('component.keyValueEditor.key')"
        data-index="key"
        align="center"
      />
      <TableColumn
        :title="$t('component.keyValueEditor.value')"
        data-index="value"
        align="center"
      />
    </Table>
  </div>
</template>

<style scoped></style>
