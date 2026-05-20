<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { componentData } from '#/views/dev/schema-field/data';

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
    fieldName: 'component',
    label: '组件类型',
    component: 'Select',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: '请选择组件类型',
      options: componentData,
    },
    dependencies: {
      triggerFields: ['component', 'fieldName', 'remark', 'ext'],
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
  {
    fieldName: 'fieldName',
    label: '字段名称',
    component: 'Input',
    componentProps: {
      placeholder: '请输入字段名称',
    },
  },
  {
    fieldName: 'remark',
    label: '字段注释',
    component: 'Input',
    componentProps: {
      placeholder: '请输入字段注释',
    },
  },
  {
    fieldName: 'ext.required',
    label: '必填',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      placeholder: '请选择必填',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.span',
    label: '栅格数',
    component: 'ApiRadioGroup',
    help: '原始数据是24栅格，转为tailwind后，只能是12栅格',
    componentProps: {
      class: 'w-full',
      placeholder: '请输入栅格数',
      isBtn: true,
      size: 'default',
      api: () => {
        const options = [];
        for (let i = 1; i <= 12; i++) {
          if (![1, 5, 7, 8, 9, 10, 11].includes(i)) {
            options.push({
              label: i < 10 ? `0${i}` : i,
              value: i * 2,
            });
          }
        }
        return Promise.resolve(options);
      },
    },
  },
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
