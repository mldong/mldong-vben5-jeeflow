<script setup lang="ts">
defineProps({
  extra: { default: null },
  actions: { type: Array, default: () => [] },
});
</script>

<template>
  <div
    class="ant-list-item flex cursor-pointer items-center justify-between bg-[var(--m-background-color)] px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700/50"
  >
    <div class="flex-1">
      <slot></slot>
    </div>
    <div v-if="extra">
      <slot name="extra">{{ extra }}</slot>
    </div>
  </div>
</template>
