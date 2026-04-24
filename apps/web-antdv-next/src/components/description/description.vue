<script setup lang="ts">
import { h, computed, type CSSProperties, type PropType } from 'vue';
import type { DescItem } from './types';

import { Descriptions } from 'antdv-next';

import { componentMap } from '#/components/view/component-map';
import { get } from '#/util/tool';

const props = defineProps({
  title: { type: String, default: '' },
  bordered: { type: Boolean, default: true },
  size: {
    type: String as PropType<'default' | 'middle' | 'small'>,
    default: undefined,
  },
  column: {
    type: [Number, Object] as PropType<
      | number
      | { xxl: number; xl: number; lg: number; md: number; sm: number; xs: number }
    >,
    default: () => 12,
  },
  labelStyle: {
    type: Object as PropType<CSSProperties>,
    default() {
      return { width: '120px' };
    },
  },
  contentStyle: {
    type: Object as PropType<CSSProperties>,
    default() {
      return { width: '0px' };
    },
  },
  schema: {
    type: Array as PropType<DescItem[]>,
    default: () => [],
  },
  data: { type: Object, default: undefined },
});

// ✅ 100% 匹配 antdv-next 类型：content + 响应式 computed
const items = computed(() => {
  if (!props.schema || !props.data) return [];

  return props.schema.map((item) => {
    const value = get(props.data, item.field);
    let content: any = value ?? '-';

    // 自定义组件
    if (item.component && componentMap.has(item.component)) {
      content = h(componentMap.get(item.component) as any, {
        value,
        ...item.componentProps,
      });
    }
    // 自定义 render
    else if (item.render) {
      content = item.render(value, props.data);
    }

    // ✅ 关键：用 content，不是 children！
    return {
      label: item.label,
      span: item.span ?? 1,
      labelStyle: { ...props.labelStyle, ...item.labelStyle },
      contentStyle: props.contentStyle,
      content: content, // 👈 👈 👈 正确字段
    };
  });
});
</script>

<template>
  <Descriptions
    :bordered="bordered"
    :column="column"
    :content-style="contentStyle"
    :label-style="labelStyle"
    :size="size"
    :title="title || undefined"
    :items="items"
  />
</template>
