<script setup lang="ts">
import type { SelectValue } from 'ant-design-vue/es/select';

import { computed } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { Select } from 'ant-design-vue';

import { customDictList, enumDictList, sysDictPage } from '#/api/sys/dict';

type OptionsItem = {
  label: string;
  type: 'custom' | 'db' | 'enum';
  value: string;
};

const props = withDefaults(
  defineProps<{
    placeholder?: string;
    showSearch?: boolean;
    value?: SelectValue;
  }>(),
  {
    placeholder: '请选择字典',
    showSearch: false,
    value: undefined,
  },
);

const emit = defineEmits<{
  (e: 'update:value', value: SelectValue | undefined): void;
}>();

const value = computed({
  get() {
    return props.value;
  },
  set(val) {
    emit('update:value', val);
  },
});

defineExpose({
  getValue() {
    return value.value;
  },
});

// 获取所有字典数据并合并成分组格式
async function fetchAllDictOptions(): Promise<
  { label: string; options: OptionsItem[] }[]
> {
  const result = await Promise.all([
    sysDictPage({ pageNum: 1, pageSize: 9999 }),
    enumDictList({}),
    customDictList({}),
  ]);

  const dbDict = result[0] as undefined | { rows?: any[] };
  const enumDict = result[1] as any[] | undefined;
  const customDict = result[2] as any[] | undefined;

  const groups: { label: string; options: OptionsItem[] }[] = [
    { label: '数据库字典', options: [] },
    { label: '枚举字典', options: [] },
    { label: '自定义字典', options: [] },
  ];

  // 数据库字典
  const rows = dbDict?.rows;
  if (Array.isArray(rows)) {
    for (const item of rows) {
      groups[0]!.options.push({
        label: `${item.name}(${item.code})`,
        value: item.code,
        type: 'db',
      });
    }
  }

  // 枚举字典
  if (Array.isArray(enumDict)) {
    for (const item of enumDict) {
      groups[1]!.options.push({
        label: `${item.name}(${item.dictKey})`,
        value: item.dictKey,
        type: 'enum',
      });
    }
  }

  // 自定义字典
  if (Array.isArray(customDict)) {
    for (const item of customDict) {
      groups[2]!.options.push({
        label: `${item.name}(${item.dictKey})`,
        value: item.dictKey,
        type: 'custom',
      });
    }
  }

  // 过滤空分组
  return groups.filter((g) => g.options.length > 0);
}

// 本地搜索过滤
function filterOption(input: string, option: any): boolean {
  const label = option.label || '';
  const value = option.value || '';
  const keyword = input.toLowerCase();
  return (
    label.toLowerCase().includes(keyword) ||
    value.toLowerCase().includes(keyword)
  );
}
</script>

<template>
  <ApiComponent
    :api="fetchAllDictOptions"
    v-model="value"
    model-prop-name="value"
    loading-slot="suffixIcon"
    visible-event="onDropdownVisibleChange"
    class="w-full"
    :show-search="showSearch"
    :filter-option="showSearch ? filterOption : undefined"
    :component="Select"
    :placeholder="placeholder"
  />
</template>

<style lang="scss" scoped></style>
