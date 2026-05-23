<script setup lang="ts">
import type { SelectValue } from 'ant-design-vue/es/select';

import { computed, ref, watch } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { useDebounceFn } from '@vueuse/core';
import { TreeSelect } from 'ant-design-vue';

import { createApiFunction } from '#/util/tool';

const props = withDefaults(
  defineProps<{
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
    childrenField?: string;
    labelField?: string;
    // 请求方式
    requestMethod?: 'get' | 'post';
    value?: SelectValue;
    valueField?: string;
  }>(),
  {
    valueField: 'id',
    labelField: 'name',
    childrenField: 'children',
    requestMethod: 'post',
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
    :params="{ _apiVersion: apiVersion }"
  />
</template>
<style lang="scss" scoped></style>
