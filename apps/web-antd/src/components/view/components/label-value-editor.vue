<script setup lang="ts">
import { computed } from 'vue';

import { Table, TableColumn } from 'ant-design-vue';

const props = defineProps<{
  value?: any[];
}>();

defineEmits<{
  'update:value': [val: any[]];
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
      row-key="value"
    >
      <TableColumn title="显示标签" data-index="label" align="center" />
      <TableColumn title="选项值" data-index="value" align="center" />
    </Table>
  </div>
</template>

<style scoped></style>
