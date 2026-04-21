<script setup lang="ts">
import { computed } from 'vue';

import { ApiComponent } from '@vben/common-ui';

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
</script>

<template>
  <ApiComponent
    :api="createApiFunction(api, requestMethod)"
    v-model="value"
    model-prop-name="value"
    :component="RadioClassGroup"
  />
</template>

<style lang="less" scoped></style>
