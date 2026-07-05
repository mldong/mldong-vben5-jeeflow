<script setup lang="ts">
import { ref, watch } from 'vue';

// @ts-ignore - vue-tsc 无法解析嵌套目录 .vue 模块声明(运行时正常)
// eslint-disable-next-line import/no-unresolved
import InputTextAreaAutoSize from '../form/input-text-area-auto-size.vue';

const props = defineProps({
  value: {
    type: Array,
    default: () => [],
  },
});
const mValue = ref<Array<any>>(props.value);
watch(
  () => props.value,
  (val: any) => {
    mValue.value = val;
  },
  {
    deep: true,
  },
);
</script>
<template>
  <InputTextAreaAutoSize v-model:value="mValue" :view="true" />
</template>
