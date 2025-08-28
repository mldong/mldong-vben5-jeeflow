<template>
  <ApiComponent 
    :api="createApiFunction(api, requestMethod)" 
    v-model="value" 
    model-prop-name="value" 
    :component="TreeSelect"
    optionsPropName="treeData"
    loadingSlot="suffixIcon"
    class="w-full"
    visibleEvent="onVisibleChange"
    :field-names="{ label: labelField, value: valueField, children: childrenField }" />
</template>
<script setup lang="ts">
  import type { SelectValue } from 'ant-design-vue/es/select';
  import { ApiComponent } from '@vben/common-ui';
  import { TreeSelect } from 'ant-design-vue'
  import { createApiFunction } from '#/util/tool';
  import { computed } from 'vue';
  const props = withDefaults(defineProps<{
    value?: SelectValue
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
    (e: 'update:value', value: SelectValue | undefined): void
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
<style lang="scss" scoped></style>
