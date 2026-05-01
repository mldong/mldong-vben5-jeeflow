<script setup lang="ts">
import type { VNode } from 'vue';

import type { ListItemType } from './type';

defineProps({
  bordered: { type: Boolean, default: false },
  split: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
  header: {
    type: [String, Object] as unknown as () => string | VNode | VNode[],
    default: undefined,
  },
  footer: {
    type: [String, Object] as unknown as () => string | VNode | VNode[],
    default: undefined,
  },
  size: { type: String, default: 'default' },
  dataSource: { type: Array<ListItemType>, default: () => [] },
});
</script>

<template>
  <div
    class="ant-list rounded bg-[var(--m-background-color)]"
    :class="[bordered ? 'border border-gray-200 dark:border-gray-700' : '']"
  >
    <div
      v-if="$slots.header || header"
      class="border-b border-gray-200 px-4 py-3 dark:border-gray-700"
    >
      <slot name="header">{{ header }}</slot>
    </div>

    <div class="divide-y divide-gray-200 dark:divide-gray-700">
      <slot
        name="renderItem"
        v-for="(item, index) in dataSource"
        :key="index"
        :item="item"
        :index="index"
      ></slot>
      <slot></slot>
    </div>

    <div
      v-if="$slots.footer || footer"
      class="border-t border-gray-200 px-4 py-3 dark:border-gray-700"
    >
      <slot name="footer">{{ footer }}</slot>
    </div>
  </div>
</template>
