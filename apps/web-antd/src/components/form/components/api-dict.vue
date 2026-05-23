<script setup lang="ts">
import type { PropType } from 'vue';

import { computed, ref, watch } from 'vue';

import { useDebounceFn } from '@vueuse/core';

import { useDictStore } from '#/store/dict';

import { ApiCheckboxGroup, ApiRadioGroup, ApiSelect } from '..';

type OptionsItem = { disabled?: boolean; label: string; value: string };

const props = defineProps({
  renderType: {
    type: String as PropType<'CheckboxGroup' | 'RadioGroup' | 'Select'>,
    default: 'Select',
  },
  api: {
    type: [Function, String] as PropType<
      (arg?: any) => Promise<OptionsItem[]> | String
    >,
    default: null,
  },
  requestMethod: {
    // 请求方法
    type: String,
    default: 'post',
  },
  // api params
  params: {
    type: Object as PropType<any>,
    default: () => ({}),
  },
  code: {
    type: String,
    default: undefined,
  },
});
const DictComponent = computed(() => {
  if (props.renderType === 'RadioGroup') {
    return ApiRadioGroup;
  } else if (props.renderType === 'CheckboxGroup') {
    return ApiCheckboxGroup;
  }
  return ApiSelect;
});
const dictStore = useDictStore();

// 用于触发组件重新渲染的 key
const componentKey = ref(0);

// 防抖更新 key，避免频繁切换时重复创建组件
const debouncedUpdateKey = useDebounceFn(() => {
  componentKey.value++;
}, 300);

// 监听 code 变化，当 code 变化时防抖触发组件重新创建
watch(
  () => props.code,
  () => {
    debouncedUpdateKey();
  },
);

const fetch: any = () => {
  return dictStore.requestData(props.code as string);
};
</script>
<template>
  <DictComponent :key="componentKey" :api="props.code ? fetch : props.api" />
</template>
