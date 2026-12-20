<script setup lang="ts">
import { computed } from 'vue';

import { Table, TableColumn } from 'ant-design-vue';

interface ColumnDef {
  dataIndex?: string;
  field?: string;
  label?: string;
  title?: string;
  value?: string;
  width?: number | string;
}

const props = withDefaults(
  defineProps<{
    columns?: ColumnDef[] | string;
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

// 与表单端 EditTable 一致：设计器里列配置是 JSON 字符串，列可写 field/dataIndex/value 与 title/label
const configColumns = computed(() => {
  let cols: any = props.columns;
  if (typeof cols === 'string') {
    try {
      cols = JSON.parse(cols);
    } catch {
      cols = [];
    }
  }
  return (Array.isArray(cols) ? cols : []).map((col: ColumnDef) => ({
    field: col.field || col.dataIndex || col.value || '',
    title: col.title || col.label || '',
    width: col.width,
  }));
});

const hasColumns = computed(() => configColumns.value.length > 0);

// 没有配置列时从数据自动生成
const autoColumns = computed(() => {
  if (hasColumns.value) return [];
  const keys: string[] = [];
  tableData.value.forEach((row) => {
    Object.keys(row).forEach((k) => {
      if (!keys.includes(k)) keys.push(k);
    });
  });
  return keys.map((k) => ({ field: k, title: k, width: undefined }));
});

const displayColumns = computed(() =>
  hasColumns.value ? configColumns.value : autoColumns.value,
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
