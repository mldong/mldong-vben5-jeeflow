<script setup lang="ts">
const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
});
</script>
<template>
  <pre>{{ props.value }}</pre>
</template>
