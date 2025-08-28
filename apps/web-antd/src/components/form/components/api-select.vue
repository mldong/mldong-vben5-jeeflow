<template>
  <ApiComponent 
  :api="createApiFunction(api, requestMethod)" 
  v-model="value" 
  model-prop-name="value" 
  loadingSlot='suffixIcon'
  visibleEvent='onDropdownVisibleChange'
  class="w-full"
  :component="Select" />
</template>
<script setup lang="ts">
  import type { SelectValue } from 'ant-design-vue/es/select';
  import { ApiComponent } from '@vben/common-ui';
  import { Select } from 'ant-design-vue'
  import { createApiFunction } from '#/util/tool';
  import { computed } from 'vue';
  const props = defineProps<{
    value?: SelectValue
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string
    // 请求方式
    requestMethod?: 'get' | 'post'
  }>()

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
