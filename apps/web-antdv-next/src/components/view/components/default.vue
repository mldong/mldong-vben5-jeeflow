<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
});

defineProps({
  value: {
    type: [String, Number, Boolean, Object, Array],
    default: '',
  },
});

defineEmits(['update:value']);
</script>

<template>
  <span>{{ value }}</span>
</template>

<style lang="less" scoped></style>
