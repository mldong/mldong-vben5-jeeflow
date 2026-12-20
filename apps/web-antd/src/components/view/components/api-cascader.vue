<script lang="ts" setup>
import { computed, useAttrs } from 'vue';

import ApiSelect from './api-select.vue';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    childrenField?: string;
    labelField?: string;
    pathSeparator?: string;
    value?:
      | Array<Array<number | string> | number | string>
      | null
      | number
      | string;
    valueField?: string;
  }>(),
  {
    labelField: 'name',
    valueField: 'id',
    childrenField: 'children',
    pathSeparator: '\\',
    value: undefined,
  },
);

// 透传其余属性（api/params 等），但不能让表单绑定的完整路径覆盖叶子值
const attrs = useAttrs();
const passAttrs = computed(() => {
  const { modelValue: _m, 'onUpdate:modelValue': _u, ...rest } = attrs;
  return rest;
});

// 级联值是从根到叶的路径，回显只需叶子节点，路径标签由树查找补全
const leafValue = computed(() => {
  const path =
    typeof props.value === 'string' ? props.value.split(',') : props.value;
  if (!Array.isArray(path)) return path;
  if (path.some((item) => Array.isArray(item))) {
    return path.map((item) =>
      Array.isArray(item) ? item.at(-1) : item,
    ) as Array<number | string>;
  }
  return path.at(-1) as number | string | undefined;
});
</script>
<template>
  <ApiSelect
    v-bind="passAttrs"
    :value="leafValue"
    :label-field="labelField"
    :value-field="valueField"
    :children-field="childrenField"
    :path-separator="pathSeparator"
  />
</template>
