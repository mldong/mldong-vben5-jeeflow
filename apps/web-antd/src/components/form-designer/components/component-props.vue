<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { formComponentData } from '#/views/dev/schema-field/data';

import { createFormDesignerHandleValuesChange } from '../utils/form-designer-props';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
  currentIndex: {
    type: Number,
    default: -1,
  },
  revision: {
    type: Number,
    default: 0,
  },
});

const emits = defineEmits(['update:value']);

// 标记是否正在 setValues，防止 handleValuesChange 误触发
const isSettingValues = ref(false);

const currentRow = computed({
  get() {
    if (props.value?.columns && props.currentIndex >= 0) {
      return props.value.columns[props.currentIndex] || {};
    }
    return {};
  },
  set(val: any) {
    if (
      val &&
      Object.keys(val).length > 0 &&
      props.currentIndex >= 0 &&
      props.value?.columns
    ) {
      const oldRow = props.value.columns[props.currentIndex] || {};
      const columns = [...props.value.columns];
      columns[props.currentIndex] = {
        ...oldRow,
        ...val,
      };
      emits('update:value', {
        ...props.value,
        columns,
      });
    }
  },
});

const handleValuesChange = createFormDesignerHandleValuesChange({
  emit: emits as (event: string, ...args: any[]) => void,
  props,
  currentRow,
  isSettingValues,
});

// 组件专属配置的显隐依赖 values.component，这里只保留隐藏字段承载组件类型
const componentField = {
  fieldName: 'component',
  component: 'Input',
  hideLabel: true,
  dependencies: {
    show: false,
    triggerFields: ['component'],
  },
};

const componentMapData: Record<string, any> = {};
formComponentData.forEach((item) => {
  const cloneProps = cloneDeep(item.props || []);
  cloneProps.forEach((p: any) => {
    p.formItemClass = 'col-span-12';
  });
  const [Form, Api] = useVbenForm({
    showDefaultActions: false,
    layout: 'vertical',
    commonConfig: {
      formItemClass: 'p-2',
    },
    handleValuesChange,
    schema: [componentField, ...cloneProps],
  });
  componentMapData[item.value] = {
    // 带默认值的配置项：字段未保存该键时不应回显默认值，否则面板与实际存储不一致
    defaultKeys: cloneProps
      .filter((p: any) => p.defaultValue !== undefined)
      .map((p: any) => p.fieldName as string)
      .filter((name: string) => name.startsWith('ext.')),
    form: Form,
    formApi: Api,
    hasProps: cloneProps.length > 0,
  };
});

const currentComponent = computed(
  () => componentMapData[currentRow.value.component],
);

let refreshVersion = 0;
const refreshForm = async () => {
  const version = ++refreshVersion;
  const formApi = currentComponent.value?.formApi;
  if (props.currentIndex >= 0 && formApi) {
    const row = currentRow.value;
    isSettingValues.value = true;
    await formApi.resetForm();
    if (version !== refreshVersion) return;
    await formApi.setValues(row);
    const unset = currentComponent.value.defaultKeys.filter(
      (name: string) => row.ext?.[name.slice(4)] === undefined,
    );
    await Promise.all(
      unset.map((name: string) => formApi.setFieldValue(name, undefined)),
    );
    await nextTick();
    if (version === refreshVersion) isSettingValues.value = false;
  }
};

onMounted(() => {
  refreshForm();
});
watch(
  [
    () => props.currentIndex,
    () => currentRow.value.component,
    () => props.value?.columns?.length,
    () => props.revision,
  ],
  () => refreshForm(),
  { flush: 'post' },
);
</script>
<template>
  <div v-if="currentIndex >= 0 && currentComponent?.hasProps">
    <component :is="currentComponent.form" />
  </div>
</template>
