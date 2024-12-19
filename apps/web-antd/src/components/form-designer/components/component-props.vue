<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import {
  componentData,
  componentPropsData,
} from '#/views/dev/schema-field/data';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
  currentIndex: {
    type: Number,
    default: -1,
  },
});
const emits = defineEmits(['update:value']);
const currentRow = computed({
  get() {
    if (props.value?.columns && props.currentIndex >= 0) {
      return props.value.columns[props.currentIndex];
    }
    return {};
  },
  set(val: any) {
    if (val && Object.keys(val).length > 0 && props.currentIndex >= 0) {
      const columns = props.value.columns;
      columns[props.currentIndex] = {
        ...val,
        ext: {
          ...columns[props.currentIndex].ext,
          ...val.ext,
        },
      };
      const newValue = {
        ...props.value,
        columns,
      };
      emits('update:value', newValue);
    }
  },
});
const formSchema = [
  {
    fieldName: 'fieldName',
    label: '字段名称',
    component: 'Input',
    componentProps: {
      placeholder: '请输入字段名称',
    },
    dependencies: {
      triggerFields: ['fieldName'],
      show: false,
    },
  },
  {
    fieldName: 'remark',
    label: '字段注释',
    component: 'Input',
    componentProps: {
      placeholder: '请输入字段注释',
    },
    dependencies: {
      triggerFields: ['remark'],
      show: false,
    },
  },
  {
    fieldName: 'component',
    label: '组件类型',
    component: 'Select',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: '请选择组件类型',
      options: componentData,
      disabled: true,
    },
    dependencies: {
      triggerFields: ['component', 'ext'],
      trigger(values: any) {
        if (values.remark && values.fieldName) {
          currentRow.value = {
            ...currentRow.value,
            ...values,
          };
        }
      },
    },
  },
  ...componentPropsData
    .filter((item) => {
      return item.fieldName !== 'componentConfig';
    })
    .map((item) => {
      return {
        ...item,
        formItemClass: 'col-span-12',
      };
    }),
];
const [BasicForm, formApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: {
    formItemClass: 'p-2',
  },
  schema: formSchema,
});
onMounted(() => {
  if (props.currentIndex >= 0) {
    formApi.resetForm();
    formApi.setValues(currentRow.value);
  }
});
watch(
  () => props.currentIndex,
  () => {
    if (props.currentIndex >= 0) {
      formApi.resetForm();
      formApi.setValues(currentRow.value);
    }
  },
);
</script>
<template>
  <BasicForm v-if="props.currentIndex >= 0" />
  <div v-else class="flex h-full items-center justify-center">
    <div class="text-center">
      <div class="text-16 mb-4">请选择左侧表单</div>
    </div>
  </div>
</template>
