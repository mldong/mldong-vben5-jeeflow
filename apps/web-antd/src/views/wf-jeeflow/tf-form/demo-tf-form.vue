<script setup lang="ts">
import type { VbenFormSchema } from '#/adapter/form';

import { nextTick, watch } from 'vue';

import { useVbenForm } from '#/adapter/form';
import { FormDescription } from '#/components/form-description';

defineOptions({ name: 'DemoTfForm', title: '测试任务节点自定义表单' });

const props = defineProps({
  view: { type: Boolean, default: false },
  task: { type: Object, default: null },
});
const model = defineModel<Record<string, any>>({ default: () => ({}) });
const schema: VbenFormSchema[] = [
  {
    fieldName: 'tf_demoResult',
    label: '审批结果',
    component: 'Select',
    rules: 'required',
    componentProps: {
      options: [
        { label: '同意', value: 'agree' },
        { label: '驳回', value: 'reject' },
      ],
    },
  },
  {
    fieldName: 'tf_demoComment',
    label: '审批意见',
    component: 'Textarea',
    componentProps: { rows: 3, placeholder: '可选' },
  },
];

let applying = false;
function onValuesChange(values: Record<string, any>) {
  if (applying) return;
  const next = { ...model.value, ...values };
  if (JSON.stringify(next) === JSON.stringify(model.value)) return;
  model.value = next;
}

const [BasicForm, formApi] = useVbenForm({
  showDefaultActions: false,
  schema,
  handleValuesChange: onValuesChange,
});

watch(
  model,
  (value) => {
    if (applying) return;
    applying = true;
    formApi.setValues(value ?? {}, false);
    nextTick(() => {
      applying = false;
    });
  },
  { deep: true, immediate: true },
);

function validate() {
  if (props.view) return null;
  if (!model.value.tf_demoResult) return '请选择审批结果';
  return null;
}

defineExpose({ validate, getFormApi: () => formApi });
</script>

<template>
  <FormDescription v-if="view" :data="model" :form-options="{ schema }" />
  <BasicForm v-else />
</template>
