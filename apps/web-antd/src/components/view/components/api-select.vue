<template>
  <ApiComponent
    v-if="value"
    v-model="value"
    model-prop-name="value"
    :api="withCacheApi"
    :request-method="requestMethod"
    :params="{
      ...params,
      __value__: value,
      includeType: 2,
      includeIds: ($attrs.mode=='multiple' || (typeof value === 'string' && value?.includes(','))) ? (typeof value === 'string' ? value.split(',') : value) : [value]
    }"
    :component="ApiView"
    :label-field="labelField"
    :value-field="valueField"
    :children-field="childrenField"
  />
</template>

<script setup lang="ts">
  import { ApiComponent } from '@vben/common-ui';
  import ApiView from '#/components/view/api-view.vue'
  import { withCache } from '#/store/api-cache'
  import { computed } from 'vue';
  
  const props = defineProps<{
    value?: string | undefined | number | null | Array<string | number>
    labelField?: string
    valueField?: string
    childrenField?: string
    /** 获取options数据的函数 */
    api?: ((arg?: any) => Promise<any[] | Record<string, any>>) | string
    // 请求方式
    requestMethod?: 'get' | 'post'
    /** 传递给api的参数 */
    params?: Record<string, any>
    cacheExpireTime?: number
  }>()

  const emit = defineEmits<{
    (e: 'update:value', value: string | undefined | number | null | Array<string | number>): void
  }>()
  
  // 使用 computed 缓存 withCache 实例
  const withCacheApi = computed(() => {
    return withCache(props.api, {
      expireTime: props.cacheExpireTime,
      requestMethod: props.requestMethod
    }) as any
  })
  
  const value = computed({
    get() {
      return props.value
    },
    set(val) {
      emit('update:value', val)
    }
  })
</script>
