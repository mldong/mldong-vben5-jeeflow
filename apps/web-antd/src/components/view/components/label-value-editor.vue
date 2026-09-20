<script setup lang="ts">
import { computed } from 'vue';

import { Table, TableColumn } from 'ant-design-vue';

import { $t } from '#/locales';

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
      <TableColumn
        :title="$t('component.labelValueEditor.labelTitle')"
        data-index="label"
        align="center"
      />
      <TableColumn
        :title="$t('component.labelValueEditor.valueTitle')"
        data-index="value"
        align="center"
      />
    </Table>
  </div>
</template>

<style scoped></style>
