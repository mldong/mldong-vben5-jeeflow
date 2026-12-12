<script setup lang="ts">
import type { VbenFormSchema } from '#/adapter/form';

import { nextTick, watch } from 'vue';

import { useVbenForm } from '#/adapter/form';
import { FormDescription } from '#/components/form-description';

defineOptions({ name: 'DemoWfForm', title: '演示申请表单' });

const props = defineProps({
  defineId: { type: [String, Number], default: '' },
  instanceId: { type: [String, Number], default: '' },
  view: { type: Boolean, default: false },
  task: { type: Object, default: null },
});
const model = defineModel<Record<string, any>>({ default: () => ({}) });
const schema: VbenFormSchema[] = [
  {
    fieldName: 'f_demoTitle',
    label: '演示标题',
    component: 'Input',
    rules: 'required',
    componentProps: { placeholder: '请输入标题' },
  },
  {
    fieldName: 'f_demoType',
    label: '演示类型',
    component: 'Select',
    componentProps: {
      options: [
        { label: '普通申请', value: 'normal' },
        { label: '费用报销', value: 'expense' },
        { label: '其他', value: 'other' },
      ],
    },
  },
  {
    fieldName: 'f_demoRemark',
    label: '说明',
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
  if (!String(model.value.f_demoTitle ?? '').trim()) return '请填写演示标题';
  return null;
}

defineExpose({ validate, getFormApi: () => formApi });
</script>

<template>
  <FormDescription v-if="view" :data="model" :form-options="{ schema }" />
  <BasicForm v-else />
</template>
