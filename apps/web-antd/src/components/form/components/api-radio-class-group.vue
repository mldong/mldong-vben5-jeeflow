<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { useDebounceFn } from '@vueuse/core';

import { createApiFunction } from '#/util/tool';

import RadioClassGroup from './radio-class-group.vue';

const props = defineProps<{
  api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
  requestMethod?: 'get' | 'post';
  value?: boolean | null | number | string; // 根据你的 option.value 类型调整
}>();

const emit = defineEmits<{
  (
    e: 'update:value',
    value: boolean | null | number | string | undefined,
  ): void;
}>();

const value = computed({
  get() {
    return props.value;
  },
  set(val) {
    // val 是单个选中的值（如 'option1'）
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
    :component="RadioClassGroup"
    :params="{ _apiVersion: apiVersion }"
  />
</template>

<style lang="less" scoped></style>
