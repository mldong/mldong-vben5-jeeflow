<script setup lang="ts">
import { useVbenForm } from '@vben/common-ui';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:value']);
const [BasicForm] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: {
    formItemClass: 'p-2',
  },
  schema: [
    {
      fieldName: 'layout',
      label: '表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择表单布局',
        isBtn: true,
        api: () => {
          return Promise.resolve([
            { label: '水平', value: 'horizontal' },
            { label: '垂直', value: 'vertical' },
            { label: '内联', value: 'inline' },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['layout'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'labelWidth',
      label: '标签宽度(px)',
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入标签宽度',
      },
      dependencies: {
        triggerFields: ['labelWidth'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
  ],
});
</script>
<template>
  <div><BasicForm /></div>
</template>
