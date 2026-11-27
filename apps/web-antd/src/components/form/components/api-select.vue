<script setup lang="ts">
import type { SelectValue } from 'ant-design-vue/es/select';

import { computed, ref, useAttrs, watch } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { useQuery } from '@tanstack/vue-query';
import { objectOmit, useDebounceFn } from '@vueuse/core';
import { Select } from 'ant-design-vue';

import { createApiFunction } from '#/util/tool';

import { toSelectValue, toSubmittedValue } from './api-select-value';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
    cache?: boolean;
    delimiter?: string;
    keywords?: string; // 关键字
    mode?: 'combobox' | 'multiple' | 'tags';
    params?: Record<string, any>;
    // 请求方式
    requestMethod?: 'get' | 'post';
    searchKeys?: string; // 关键字对应的列名
    showSearch?: boolean;
    stringValue?: boolean;
    value?: SelectValue;
  }>(),
  {
    cache: false,
    delimiter: ',',
    keywords: undefined,
    mode: undefined,
    params: {} as any,
    requestMethod: 'post',
    searchKeys: undefined,
    showSearch: false,
    stringValue: false,
    value: undefined,
  },
);

const emit = defineEmits<{
  (e: 'update:value', value: SelectValue | undefined): void;
}>();
const attrs = useAttrs();
const componentAttrs = computed(() =>
  objectOmit(attrs, ['modelValue', 'onUpdate:modelValue']),
);

const usesStringValue = computed(
  () =>
    props.stringValue && (props.mode === 'multiple' || props.mode === 'tags'),
);

const value = computed({
  get() {
    return usesStringValue.value
      ? (toSelectValue(props.value, props.delimiter) as SelectValue)
      : props.value;
  },
  set(val) {
    emit(
      'update:value',
      usesStringValue.value
        ? (toSubmittedValue(val, props.delimiter) as SelectValue)
        : val,
    );
  },
});

defineExpose({
  getValue() {
    return props.value;
  },
});
const searchValue = ref('');
const handleSearch = (value: string) => {
  searchValue.value = value;
};

// 用于触发 ApiComponent 重新请求的版本号
const apiVersion = ref(0);

// 防抖更新版本号，避免频繁切换时重复请求
const debouncedUpdateVersion = useDebounceFn(() => {
  apiVersion.value++;
}, 300);

// 监听 api 变化，当 api 变化时防抖触发 ApiComponent 重新请求
watch(
  () => props.api,
  () => {
    debouncedUpdateVersion();
  },
);

const fetchQueryFn = () => {
  const params = {
    ...props.params,
    keywords: searchValue.value,
    searchKeys: props.searchKeys,
  };
  return createApiFunction(props.api, props.requestMethod)(params);
};

const { promise: fetchDataFn } = useQuery({
  experimental_prefetchInRender: true,
  queryFn: fetchQueryFn,
  queryKey: [
    'api-select',
    props.api,
    props.requestMethod || 'post',
    JSON.stringify(props.params || {}),
    searchValue.value,
    props.searchKeys,
  ],
  // refetchOnMount: 'always',
  staleTime: 1000 * 60 * 5,
});
async function fetchOptions() {
  return await fetchDataFn.value;
}
</script>
<template>
  <ApiComponent
    v-bind="componentAttrs"
    :api="
      props.cache && !props.showSearch
        ? fetchOptions
        : createApiFunction(props.api, props.requestMethod)
    "
    v-model="value"
    model-prop-name="value"
    loading-slot="suffixIcon"
    visible-event="onDropdownVisibleChange"
    class="w-full"
    :show-search="showSearch"
    @search="handleSearch"
    :params="{
      ...params,
      keywords: searchValue,
      searchKeys,
      // 添加版本号，当 api 变化时触发重新请求
      _apiVersion: apiVersion,
    }"
    :filter-option="showSearch ? false : undefined"
    :component="Select"
    :mode="mode"
  />
</template>
<style lang="scss" scoped></style>
