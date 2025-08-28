<template>
  <ApiComponent 
  :api="createApiFunction(api, requestMethod)"
  :button-style="isBtn ? 'solid' : 'outline'"
  :option-type="isBtn ? 'button' : 'default'"
  v-model="value" model-prop-name="value" 
  :component="RadioGroup" />
</template>
<script setup lang="ts">
  import { ApiComponent } from '@vben/common-ui';
  import { RadioGroup } from 'ant-design-vue'
  import { createApiFunction } from '#/util/tool';
  import { computed } from 'vue'
  import type { SelectValue } from 'ant-design-vue/es/select';
  const props = defineProps<{
    value?: SelectValue
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string
    // 请求方式
    requestMethod?: 'get' | 'post'
    // 是否按钮
    isBtn: boolean
  }>()

  const emit = defineEmits<{
    (e: 'update:value', value: SelectValue): void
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
