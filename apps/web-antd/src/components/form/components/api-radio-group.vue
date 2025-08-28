<script setup lang="ts">
import type { SelectValue } from 'ant-design-vue/es/select';

import { computed } from 'vue';

import { ApiComponent } from '@vben/common-ui';

import { RadioGroup } from 'ant-design-vue';

import { createApiFunction } from '#/util/tool';

const props = defineProps<{
  api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
  // 是否按钮
  isBtn: boolean;
  // 请求方式
  requestMethod?: 'get' | 'post';
  value?: SelectValue;
}>();

const emit = defineEmits<{
  (e: 'update:value', value: SelectValue): void;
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
    :button-style="isBtn ? 'solid' : 'outline'"
    :option-type="isBtn ? 'button' : 'default'"
    v-model="value"
    model-prop-name="value"
    :component="RadioGroup"
  />
</template>
<style lang="less" scoped></style>
