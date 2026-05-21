<script setup lang="ts">
import { computed } from 'vue';

import { Table, TableColumn } from 'ant-design-vue';

interface ColumnDef {
  field: string;
  title: string;
  width?: number | string;
}

const props = withDefaults(
  defineProps<{
    columns?: ColumnDef[];
    showIndex?: boolean;
    value?: Record<string, any>[];
  }>(),
  {
    columns: () => [],
    showIndex: true,
    value: () => [],
  },
);

defineEmits<{
  'update:value': [val: Record<string, any>[]];
}>();

const tableData = computed(() => props.value || []);

const hasColumns = computed(() => props.columns?.length > 0);

// 没有配置列时从数据自动生成
const autoColumns = computed<ColumnDef[]>(() => {
  if (hasColumns.value) return [];
  const keys: string[] = [];
  tableData.value.forEach((row) => {
    Object.keys(row).forEach((k) => {
      if (!keys.includes(k)) keys.push(k);
    });
  });
  return keys.map((k) => ({ field: k, title: k }));
});

const displayColumns = computed(() =>
  hasColumns.value ? props.columns : autoColumns.value,
);
</script>

<template>
  <div class="w-full">
    <Table
      :data-source="tableData"
      :pagination="false"
      size="small"
      bordered
      row-key="__index"
    >
      <TableColumn
        v-if="showIndex"
        title="#"
        align="center"
        width="50"
        :custom-render="({ index }: any) => index + 1"
      />
      <TableColumn
        v-for="col in displayColumns"
        :key="col.field"
        :title="col.title"
        :data-index="col.field"
        :width="col.width"
        :ellipsis="true"
      />
    </Table>
  </div>
</template>
