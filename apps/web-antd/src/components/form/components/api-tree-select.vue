<script setup lang="ts">
import type { SelectValue } from 'ant-design-vue/es/select';

import { computed, ref, useAttrs, watch } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { objectOmit, useDebounceFn } from '@vueuse/core';
import { TreeSelect } from 'ant-design-vue';

import { createApiFunction } from '#/util/tool';

import { toSelectValue, toSubmittedValue } from './api-select-value';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
    checkStrictly?: boolean;
    childrenField?: string;
    delimiter?: string;
    labelField?: string;
    multiple?: boolean;
    // 请求方式
    requestMethod?: 'get' | 'post';
    stringValue?: boolean;
    treeCheckable?: boolean;
    value?: SelectValue;
    valueField?: string;
  }>(),
  {
    checkStrictly: false,
    childrenField: 'children',
    delimiter: ',',
    labelField: 'name',
    multiple: false,
    requestMethod: 'post',
    stringValue: false,
    treeCheckable: false,
    value: undefined,
    valueField: 'id',
  },
);

const emit = defineEmits<{
  (e: 'update:value', value: SelectValue | undefined): void;
}>();
const attrs = useAttrs();
const componentAttrs = computed(() =>
  objectOmit(attrs, ['modelValue', 'onUpdate:modelValue']),
);
const usesStringValue = computed(() => props.stringValue && props.multiple);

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
</script>
<template>
  <ApiComponent
    v-bind="componentAttrs"
    :api="createApiFunction(api, requestMethod)"
    v-model="value"
    model-prop-name="value"
    :component="TreeSelect"
    options-prop-name="treeData"
    loading-slot="suffixIcon"
    class="w-full"
    visible-event="onVisibleChange"
    :field-names="{
      label: labelField,
      value: valueField,
      children: childrenField,
    }"
    :multiple="multiple"
    :tree-checkable="treeCheckable"
    :check-strictly="checkStrictly"
    :params="{ _apiVersion: apiVersion }"
  />
</template>
<style lang="scss" scoped></style>
