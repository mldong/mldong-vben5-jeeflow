<script setup lang="ts">

import { computed } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { CheckboxGroup } from 'antdv-next';

import { createApiFunction } from '#/util/tool';

const props = defineProps<{
  api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
  // 请求方式
  requestMethod?: 'get' | 'post';
  value?: Array<any>;
}>();

const emit = defineEmits<{
  (e: 'update:value', value: Array<any> | undefined): void;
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
</script>
<template>
  <ApiComponent
    :api="createApiFunction(api, requestMethod)"
    v-model="value"
    model-prop-name="value"
    :component="CheckboxGroup"
  />
</template>
<style lang="less" scoped></style>
