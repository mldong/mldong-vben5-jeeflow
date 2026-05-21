<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import {
  formComponentData,
  formComponentSelectOptions,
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
    formItemClass: 'col-span-12',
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
    formItemClass: 'col-span-12',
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
    formItemClass: 'col-span-12',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: '请选择组件类型',
      options: formComponentSelectOptions,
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
];
const componentMapData: any = {};
formComponentData.forEach((item) => {
  const cloneProps = cloneDeep(item.props);
  cloneProps.forEach((item: any) => {
    item.formItemClass = 'col-span-12';
  });
  const [Form, Api] = useVbenForm({
    showDefaultActions: false,
    layout: 'vertical',
    commonConfig: {
      formItemClass: 'p-2',
    },
    schema: [...formSchema, ...cloneProps],
  });
  componentMapData[item.value] = {
    form: Form,
    formApi: Api,
  };
});
onMounted(() => {
  if (props.currentIndex >= 0) {
    const formApi = componentMapData[currentRow.value.component]?.formApi;
    if (formApi) {
      formApi.resetForm();
      formApi.setValues(currentRow.value);
    }
  }
});
watch(
  () => props.currentIndex,
  () => {
    if (props.currentIndex >= 0) {
      const formApi = componentMapData[currentRow.value.component]?.formApi;
      if (formApi) {
        formApi.resetForm();
        formApi.setValues(currentRow.value);
      }
    }
  },
);
watch(
  () => currentRow.value.component,
  () => {
    if (props.currentIndex >= 0) {
      const formApi = componentMapData[currentRow.value.component]?.formApi;
      if (formApi) {
        formApi.resetForm();
        formApi.setValues(currentRow.value);
      }
    }
  },
);
</script>
<template>
  <div v-if="currentIndex >= 0">
    <template v-for="(item, key) in componentMapData" :key="key">
      <component :is="item.form" v-if="currentRow.component === key" />
    </template>
  </div>
  <div v-else class="flex h-full items-center justify-center">
    <div class="text-center">
      <div class="text-16 mb-4">请选择左侧表单</div>
    </div>
  </div>
</template>
