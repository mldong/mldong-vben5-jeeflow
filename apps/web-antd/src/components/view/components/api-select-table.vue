<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { createApiFunction } from '#/util/tool';

const props = withDefaults(
  defineProps<{
    api?: ((arg?: any) => Promise<any>) | string;
    labelField?: string;
    multiple?: boolean;
    params?: Record<string, any>;
    separator?: string;
    value?: any | any[];
    valueField?: string;
  }>(),
  {
    api: '',
    labelField: 'name',
    multiple: false,
    params: () => ({}),
    separator: ', ',
    value: undefined,
    valueField: 'id',
  },
);

defineEmits<{
  'update:value': [val: any];
}>();

// 详情只有 ID 值，按接口数据把 ID 换回显示字段（与远程下拉详情的回显口径一致）
const rows = ref<any[]>([]);

const loadRows = async () => {
  if (!props.api) {
    rows.value = [];
    return;
  }
  try {
    const res: any = await createApiFunction(
      props.api,
      'post',
    )({
      pageNum: 1,
      pageSize: 1000,
      ...props.params,
    });
    const list = Array.isArray(res) ? res : res?.rows;
    rows.value = Array.isArray(list) ? list : [];
  } catch {
    rows.value = [];
  }
};

watch(
  () => props.api,
  () => {
    loadRows();
  },
  { immediate: true },
);

const labelMap = computed(() => {
  const map = new Map<string, string>();
  rows.value.forEach((row) => {
    const key = row?.[props.valueField];
    const label = row?.[props.labelField];
    if (key === undefined || key === null) return;
    if (label === undefined || label === null || label === '') return;
    map.set(String(key), String(label));
  });
  return map;
});

const resolveLabel = (item: any) => {
  if (item === undefined || item === null) return '';
  if (typeof item === 'object') {
    return String(item[props.labelField] ?? item[props.valueField] ?? '');
  }
  return labelMap.value.get(String(item)) ?? String(item);
};

const displayText = computed(() => {
  const value = props.value;
  if (value === undefined || value === null || value === '') return '';
  const delimiter = props.separator.trim();
  let values: any[];
  if (Array.isArray(value)) {
    values = value;
  } else if (
    props.multiple &&
    typeof value === 'string' &&
    value.includes(delimiter)
  ) {
    values = value.split(delimiter);
  } else {
    values = [value];
  }
  return values
    .map((v) => resolveLabel(v))
    .filter((s) => s !== '')
    .join(props.separator);
});
</script>

<template>
  <span>{{ displayText }}</span>
</template>
