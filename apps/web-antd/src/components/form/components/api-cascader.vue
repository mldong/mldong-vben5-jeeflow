<script setup lang="ts">
import type {
  CascaderOptionType,
  CascaderProps,
} from 'ant-design-vue/es/cascader';

import { computed, ref, watch } from 'vue';

import { ApiComponent } from '@vben/common-ui';
import { cloneDeep, get, isFunction } from '@vben/utils';

import { useDebounceFn } from '@vueuse/core';
import { Cascader } from 'ant-design-vue';

import { createApiFunction } from '#/util/tool';

const props = withDefaults(
  defineProps<{
    api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
    childrenField?: string;
    // 新增：初始父节点ID配置（默认0）
    defaultParentId?: number | string;
    labelField?: string;
    lazy?: boolean;
    // 新增：懒加载请求关键字段配置（默认m_EQ_parentId）
    lazyParentKey?: string;
    // 新增：叶子节点字段名配置（默认isLeaf）
    leafField?: string;
    params?: Record<string, any>;
    requestMethod?: 'get' | 'post';
    value?: Array<CascaderOptionType>;
    valueField?: string;
  }>(),
  {
    valueField: 'id',
    labelField: 'name',
    lazy: false,
    params: () => ({}),
    childrenField: 'children',
    requestMethod: 'post',
    value: () => [],
    lazyParentKey: 'm_EQ_parentId', // 默认请求key
    leafField: 'isLeaf', // 默认叶子节点字段
    defaultParentId: '0', // 默认初始父ID
  },
);

const emit = defineEmits<{
  (e: 'update:value', value: Array<CascaderOptionType>): void;
}>();

const value = computed({
  get() {
    return props.value;
  },
  set(val) {
    emit('update:value', val);
  },
});

// 使用配置的初始父ID
const parentId = ref(String(props.defaultParentId));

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

// 重构params：使用配置的lazyParentKey，并添加apiVersion触发重新请求
const finalParams = computed(() => {
  const baseParams = { ...props.params };
  if (props.lazy) {
    // 动态设置请求key，替代硬编码的m_EQ_parentId
    baseParams[props.lazyParentKey] = parentId.value;
  }
  // 添加版本号，当 api 变化时触发重新请求
  baseParams._apiVersion = apiVersion.value;
  return baseParams;
});

const apiComponentRef = ref();
const rootOptionsCache = ref<any[]>([]);

// 核心wrapApi函数（适配配置参数）
const wrapApi = (originApi: Function) => {
  return async (finalParams: Record<string, any>) => {
    if (!isFunction(originApi)) return [];

    try {
      const res = await originApi(cloneDeep(finalParams));
      const newData = Array.isArray(res) ? res : get(res, '', []);

      if (!props.lazy) {
        return newData;
      }

      const transformedNewData = newData.map((item: any) => ({
        ...item,
        label: get(item, props.labelField),
        value: get(item, props.valueField),
        // 使用配置的叶子节点字段
        isLeaf: get(item, props.leafField, true),
        loading: false,
        [props.childrenField]: [],
      }));

      let oldOptions = rootOptionsCache.value;
      if (oldOptions.length === 0) {
        oldOptions = apiComponentRef.value?.getOptions() || [];
      }
      const newOptions = cloneDeep(oldOptions);

      // 使用配置的lazyParentKey和defaultParentId判断根节点
      if (finalParams[props.lazyParentKey] === String(props.defaultParentId)) {
        rootOptionsCache.value = transformedNewData;
        return transformedNewData;
      }

      const findAndAppendParent = (nodes: any[], parentId: number | string) => {
        for (const node of nodes) {
          if (String(node.value) === String(parentId)) {
            node[props.childrenField] = transformedNewData;
            node.loading = false;
            return true;
          }
          if (node[props.childrenField]?.length) {
            const found = findAndAppendParent(
              node[props.childrenField],
              parentId,
            );
            if (found) return true;
          }
        }
        return false;
      };

      // 使用配置的lazyParentKey获取父ID
      findAndAppendParent(newOptions, finalParams[props.lazyParentKey]);
      return newOptions;
    } catch (error) {
      console.warn('接口请求失败：', error);
      return (
        rootOptionsCache.value || apiComponentRef.value?.getOptions() || []
      );
    }
  };
};

const finalApi = computed(() => {
  const originApi = createApiFunction(props.api, props.requestMethod);
  return wrapApi(originApi);
});

// 对齐AntD官方的loadData
const loadData: CascaderProps['loadData'] = (selectedOptions) => {
  if (!props.lazy) return;

  const targetOption = selectedOptions[selectedOptions.length - 1];
  if (!targetOption || targetOption.isLeaf || targetOption.loading) return;

  targetOption.loading = true;
  parentId.value = String(targetOption.value);

  // 动态传递配置的lazyParentKey
  if (apiComponentRef.value?.updateParam) {
    apiComponentRef.value.updateParam({
      [props.lazyParentKey]: parentId.value,
    });
  }
};

defineExpose({
  getValue() {
    return value.value;
  },
});
</script>

<template>
  <ApiComponent
    ref="apiComponentRef"
    v-model="value"
    model-prop-name="value"
    :component="Cascader"
    :params="finalParams"
    :value-field="valueField"
    :label-field="labelField"
    :load-data="lazy ? loadData : undefined"
    :children-field="childrenField"
    :api="finalApi"
    class="w-full"
    :style="{ width: '100%' }"
  />
</template>

<style lang="less" scoped></style>
