<script setup lang="ts">
import type { CheckboxValueType } from 'ant-design-vue/es/checkbox/interface';

import { computed, ref, watch } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { useDebounceFn } from '@vueuse/core';

import { createApiFunction } from '#/util/tool';

import CheckboxClassGroup from './checkbox-class-group.vue';

const props = defineProps<{
  api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
  // 请求方式
  requestMethod?: 'get' | 'post';
  value?: Array<CheckboxValueType>;
}>();

const emit = defineEmits<{
  (e: 'update:value', value: Array<CheckboxValueType> | undefined): void;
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
    :component="CheckboxClassGroup"
    :params="{ _apiVersion: apiVersion }"
  />
</template>
<style lang="less" scoped></style>
