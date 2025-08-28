<template>
  <ApiComponent :api="createApiFunction(api, requestMethod)" v-model="value" model-prop-name="value" :component="CheckboxGroup" />
</template>
<script setup lang="ts">
  import { computed } from 'vue'
  import type { CheckboxValueType } from 'ant-design-vue/es/checkbox/interface';
  import { CheckboxGroup } from 'ant-design-vue';
  import { ApiComponent } from '@vben/common-ui';
  import { createApiFunction } from '#/util/tool';
  const props = defineProps<{
    value?: Array<CheckboxValueType>
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string
    // 请求方式
    requestMethod?: 'get' | 'post'
  }>()

  const emit = defineEmits<{
    (e: 'update:value', value: Array<CheckboxValueType> | undefined): void
  }>()

  const value = computed({
    get() {
      return props.value
    },
    set(val) {
      emit('update:value', val)
    }
  })
  defineExpose({
    getValue() {
      return value.value
    }
  })
</script>
<style lang="less" scoped></style>
