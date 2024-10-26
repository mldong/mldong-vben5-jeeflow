<script setup lang="ts">
import { onMounted, type PropType, ref } from 'vue';

const props = defineProps({
  api: {
    type: Function as PropType<() => Promise<unknown>>,
    default: null,
  },
  uuidField: {
    type: String,
    default: 'uuid',
  },
  base64Field: {
    type: String,
    default: 'base64',
  },
});
const emits = defineEmits(['update:modelValue']);
const uuid = ref();
const base64 = ref();
const fetch = () => {
  props.api?.().then((res: any) => {
    uuid.value = res[props.uuidField];
    base64.value = res[props.base64Field];
    emits('update:modelValue', uuid.value);
  });
};
onMounted(() => {
  fetch();
});
</script>
<template>
  <img :src="base64" @click="fetch" />
</template>
<style lang="less" scoped></style>
