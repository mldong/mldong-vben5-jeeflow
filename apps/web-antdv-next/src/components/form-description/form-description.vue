<script setup lang="ts">
import type { PropType } from 'vue';

import type { VbenFormProps } from '@vben/common-ui';

import { onMounted, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { updateDetailFormTheme, vbenFormToDetailForm } from '#/util/tool';

const props = defineProps({
  formOptions: {
    type: Object as PropType<VbenFormProps>,
    default: () => ({}),
  },
  data: {
    type: Object,
    default: () => ({}),
  },
});
const [Description, formApi] = useVbenForm({
  showDefaultActions: false,
  ...vbenFormToDetailForm(props.formOptions),
});
onMounted(() => {
  updateDetailFormTheme(props.formOptions, formApi);
  formApi?.setValues(props.data, false);
});
watch(
  () => props.data,
  () => {
    updateDetailFormTheme(props.formOptions, formApi);
    formApi?.setValues(props.data, false);
  },
  {
    deep: true,
  },
);
</script>
<template>
  <Description />
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
