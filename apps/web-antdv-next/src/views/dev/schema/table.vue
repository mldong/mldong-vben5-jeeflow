<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import SchemaTable from '#/components/schema-table/schema-table.vue';

const props = defineProps<{
  tableName?: string;
}>();
const route = useRoute();
const tableName: any = computed(
  () => route.query.tableName || route.params.tableName || props.tableName,
);
</script>
<template>
  <SchemaTable :table-name="tableName" />
</template>
<style lang="less" scoped></style>
