<script lang="ts" setup>
import ApiSelect from './api-select.vue';

withDefaults(
  defineProps<{
    childrenField?: string;
    labelField?: string;
    pathSeparator?: string;
    valueField?: string;
  }>(),
  {
    labelField: 'name',
    valueField: 'id',
    childrenField: 'children',
    pathSeparator: '\\',
  },
);
</script>
<template>
  <ApiSelect
    :label-field="labelField"
    :value-field="valueField"
    :children-field="childrenField"
    :path-separator="pathSeparator"
  />
</template>
