<template>
  <ApiComponent
    v-model="value"
    modelPropName="value"
    :component="Cascader"
    :value-field="valueField"
    :label-field="labelField"
    :children-field="childrenField"
    :api="createApiFunction(api, requestMethod)"
    class="w-full"
  />
</template>
<script setup lang="ts">
  import { Cascader } from 'ant-design-vue';
  import { ApiComponent } from '@vben/common-ui';
  import { computed } from 'vue'
  import { createApiFunction } from '#/util/tool'

  const props = withDefaults(
    defineProps<{
      value?: Array<string | number>
      valueField?: string
      labelField?: string
      childrenField?: string
      api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string
      // 请求方式
      requestMethod?: 'get' | 'post'
    }>(),
    {
      valueField: 'id',
      labelField: 'name',
      childrenField: 'children',
      requestMethod: 'post',
    }
  )

  const emit = defineEmits<{
    (e: 'update:value', value: Array<string | number> | undefined): void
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
