<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import {
  componentSelectOptions,
  formComponentData,
} from '#/views/dev/schema-field/data';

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
      const newValue = {
        ...props.value,
        columns,
      };
      emits('update:value', newValue);
    }
  },
});

// 统一的 handleValuesChange 回调
const handleValuesChange = createFormDesignerHandleValuesChange({
  emit: emits as (event: string, ...args: any[]) => void,
  props,
  currentRow,
  isSettingValues,
});

const formSchema = [
  {
    fieldName: 'fieldName',
    label: $t('dev.designer.fieldName'),
    component: 'Input',
    formItemClass: 'col-span-12',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.fieldName'),
      }),
    },
  },
  {
    fieldName: 'remark',
    label: $t('dev.designer.fieldRemark'),
    component: 'Input',
    formItemClass: 'col-span-12',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.fieldRemark'),
      }),
    },
  },
  {
    fieldName: 'component',
    label: $t('dev.designer.componentType'),
    component: 'Select',
    formItemClass: 'col-span-12',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.componentType'),
      }),
      options: componentSelectOptions,
      disabled: true,
    },
  },
];

// display 类型组件不再使用 DisplayForm，直接使用 componentMapData 中的表单
// 删除 DisplayForm，统一使用 componentMapData

const componentMapData: Record<string, any> = {};
formComponentData.forEach((item) => {
  const cloneProps = cloneDeep(item.props);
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
    schema: [...formSchema, ...cloneProps],
  });
  componentMapData[item.value] = {
    form: Form,
    formApi: Api,
  };
});

// 刷新表单
const refreshForm = () => {
  if (props.currentIndex >= 0) {
    const component = currentRow.value.component;
    const formApi = componentMapData[component]?.formApi;
    if (formApi) {
      isSettingValues.value = true;
      formApi.resetForm();
      formApi.setValues(currentRow.value);
      isSettingValues.value = false;
    }
  }
};

onMounted(() => {
  refreshForm();
});
watch(
  () => props.currentIndex,
  () => refreshForm(),
);
watch(
  () => currentRow.value.component,
  () => refreshForm(),
);
</script>
<template>
  <div v-if="currentIndex >= 0">
    <!-- 所有组件类型统一使用 componentMapData 中的表单 -->
    <template v-for="(item, key) in componentMapData" :key="key">
      <component :is="item.form" v-if="currentRow.component === key" />
    </template>
  </div>
  <div v-else class="flex h-full items-center justify-center">
    <div class="text-center">
      <div class="text-16 mb-4">{{ $t('dev.designer.selectLeftForm') }}</div>
    </div>
  </div>
</template>
