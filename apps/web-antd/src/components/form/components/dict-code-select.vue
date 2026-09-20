<script setup lang="ts">
import type { SelectValue } from 'ant-design-vue/es/select';

import { computed } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { Select } from 'ant-design-vue';

import { customDictList, enumDictList, sysDictPage } from '#/api/sys/dict';
import { $t } from '#/locales';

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
    placeholder: () => $t('component.dictCode.pleaseSelect'),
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

  const dbGroup = {
    label: $t('component.dictCode.dbDict'),
    options: [] as OptionsItem[],
  };
  const enumGroup = {
    label: $t('component.dictCode.enumDict'),
    options: [] as OptionsItem[],
  };
  const customGroup = {
    label: $t('component.dictCode.customDict'),
    options: [] as OptionsItem[],
  };
  const groups = [dbGroup, enumGroup, customGroup];

  // 数据库字典
  const rows = dbDict?.rows;
  if (Array.isArray(rows)) {
    for (const item of rows) {
      dbGroup.options.push({
        label: `${item.name}(${item.code})`,
        value: item.code,
        type: 'db',
      });
    }
  }

  // 枚举字典
  if (Array.isArray(enumDict)) {
    for (const item of enumDict) {
      enumGroup.options.push({
        label: `${item.name}(${item.dictKey})`,
        value: item.dictKey,
        type: 'enum',
      });
    }
  }

  // 自定义字典
  if (Array.isArray(customDict)) {
    for (const item of customDict) {
      customGroup.options.push({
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
