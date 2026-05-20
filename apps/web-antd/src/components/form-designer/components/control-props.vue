<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { formComponentData } from '#/views/dev/schema-field/data';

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
      options: formComponentData,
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
  // 字段属性
  {
    fieldName: 'fieldSize',
    label: '字段长度',
    component: 'InputNumber',
    componentProps: {
      class: 'w-full',
      placeholder: '请输入字段长度',
      allowClear: true,
    },
  },
  {
    fieldName: 'dataType',
    label: '数据类型',
    component: 'ApiDict',
    componentProps: {
      class: 'w-full',
      code: 'dev_schema_field_data_type',
      placeholder: '请选择数据类型',
      allowClear: true,
    },
  },
  {
    fieldName: 'isPrimary',
    label: '是否主键',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'nullable',
    label: '允许为空',
    component: 'ApiDict',
    defaultValue: 1,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'defaultValue',
    label: '默认值',
    component: 'Textarea',
    componentProps: {
      placeholder: '请输入默认值',
      allowClear: true,
    },
  },
  // 表单控制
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
    fieldName: 'ext.help',
    label: '提示语',
    component: 'Textarea',
    componentProps: {
      placeholder: '请输入提示语',
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.placeholder',
    label: '占位文本',
    component: 'Input',
    componentProps: {
      placeholder: '请输入占位文本',
      allowClear: true,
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
  // 显示控制
  {
    fieldName: 'ext.addHide',
    label: '新增隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.editHide',
    label: '编辑隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.viewHide',
    label: '详情隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.listHide',
    label: '列表隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.addDisabled',
    label: '新增禁用',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.editDisabled',
    label: '编辑禁用',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  // 搜索设置
  {
    fieldName: 'ext.search',
    label: '可搜索',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: {
      isBtn: true,
      code: 'yes_no',
      renderType: 'RadioGroup',
    },
  },
  {
    fieldName: 'ext.searchType',
    label: '搜索类型',
    component: 'Select',
    componentProps: {
      class: 'w-full',
      placeholder: '请选择搜索类型',
      allowClear: true,
      options: [
        { label: '等值 EQ', value: 'EQ' },
        { label: '包含 IN', value: 'IN' },
        { label: '模糊 LIKE', value: 'LIKE' },
        { label: '区间 BT', value: 'BT' },
      ],
    },
  },
  {
    fieldName: 'ext.searchSpan',
    label: '搜索栅格',
    component: 'InputNumber',
    componentProps: {
      class: 'w-full',
      min: 1,
      max: 24,
      placeholder: '请输入搜索栅格占位',
      allowClear: true,
    },
  },
  // 表格/布局
  {
    fieldName: 'ext.minWidth',
    label: '表格列最小宽度',
    component: 'Input',
    componentProps: {
      placeholder: '请输入表格列最小宽度',
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.width',
    label: '表格列宽度',
    component: 'Input',
    componentProps: {
      placeholder: '请输入表格列宽度',
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.labelWidth',
    label: '表单标签宽度',
    component: 'Input',
    componentProps: {
      placeholder: '请输入表单标签宽度',
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.searchLabelWidth',
    label: '搜索标签宽度',
    component: 'Input',
    componentProps: {
      placeholder: '请输入搜索标签宽度',
      allowClear: true,
    },
  },
  // 高级属性
  {
    fieldName: 'ext.controlledFieldName',
    label: '受控字段名',
    component: 'Input',
    help: '该字段显示/隐藏受哪个字段控制',
    componentProps: {
      placeholder: '请输入受控字段名',
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.controlledFieldValue',
    label: '受控字段值',
    component: 'Input',
    help: '受控字段为何值时显示，多个用英文逗号分割',
    componentProps: {
      placeholder: '请输入受控字段值',
      allowClear: true,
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
