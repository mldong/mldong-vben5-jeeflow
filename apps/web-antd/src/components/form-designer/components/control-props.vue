<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Collapse } from 'ant-design-vue';

import { componentSelectOptions } from '#/views/dev/schema-field/data';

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
const activeKeys = ref<string[]>(['basic']);

const basicFormSchema = [
  {
    fieldName: 'component',
    label: '组件类型',
    component: 'Select',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: '请选择组件类型',
      options: componentSelectOptions,
      showSearch: true,
    },
  },
  {
    fieldName: 'fieldName',
    label: '字段名称',
    component: 'Input',
    componentProps: { placeholder: '请输入字段名称' },
  },
  {
    fieldName: 'remark',
    label: '字段注释',
    component: 'Input',
    componentProps: { placeholder: '请输入字段注释' },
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
    fieldName: 'isPrimary',
    label: '是否主键',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'nullable',
    label: '允许为空',
    component: 'ApiDict',
    defaultValue: 1,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
];

const defaultValueFormSchema = [
  {
    fieldName: 'defaultValue',
    label: '默认值',
    component: 'Textarea',
    formItemClass: 'col-span-1',
    componentProps: { placeholder: '请输入默认值', allowClear: true },
  },
  {
    fieldName: 'ext.placeholder',
    label: '占位文本',
    component: 'Input',
    formItemClass: 'col-span-1',
    componentProps: { placeholder: '请输入占位文本', allowClear: true },
  },
];

const displayFormSchema = [
  {
    fieldName: 'ext.required',
    label: '必填',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.span',
    label: '栅格数',
    component: 'ApiRadioGroup',
    formItemClass: 'col-span-2',
    help: '原始数据是24栅格，转为tailwind后，只能是12栅格',
    componentProps: {
      class: 'w-full',
      isBtn: true,
      size: 'default',
      api: () => {
        const options = [];
        for (let i = 1; i <= 12; i++) {
          if (![1, 5, 7, 8, 9, 10, 11].includes(i)) {
            options.push({ label: i < 10 ? `0${i}` : i, value: i * 2 });
          }
        }
        return Promise.resolve(options);
      },
    },
  },
  {
    fieldName: 'ext.addHide',
    label: '新增隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.editHide',
    label: '编辑隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.viewHide',
    label: '详情隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.listHide',
    label: '列表隐藏',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.addDisabled',
    label: '新增禁用',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.editDisabled',
    label: '编辑禁用',
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
];

const searchFormSchema = [
  {
    fieldName: 'ext.search',
    label: '可搜索',
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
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
    dependencies: {
      triggerFields: ['ext.search'],
      if(values: any) {
        return values?.ext?.search === 1;
      },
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
    dependencies: {
      triggerFields: ['ext.search'],
      if(values: any) {
        return values?.ext?.search === 1;
      },
    },
  },
];

const styleFormSchema = [
  {
    fieldName: 'ext.description',
    label: '底部描述',
    component: 'Input',
    formItemClass: 'col-span-1',
    componentProps: { placeholder: '请输入底部描述', allowClear: true },
  },
  {
    fieldName: 'ext.help',
    label: '帮助提示',
    component: 'Input',
    componentProps: { placeholder: '请输入帮助提示', allowClear: true },
  },
  {
    fieldName: 'ext.labelWidth',
    label: '表单标签宽度',
    component: 'Input',
    componentProps: { placeholder: '请输入表单标签宽度', allowClear: true },
  },
  {
    fieldName: 'ext.searchLabelWidth',
    label: '搜索标签宽度',
    component: 'Input',
    componentProps: { placeholder: '请输入搜索标签宽度', allowClear: true },
  },
  {
    fieldName: 'ext.width',
    label: '表格列宽度',
    component: 'Input',
    componentProps: { placeholder: '请输入表格列宽度', allowClear: true },
  },
  {
    fieldName: 'ext.minWidth',
    label: '表格列最小宽度',
    component: 'Input',
    componentProps: { placeholder: '请输入表格列最小宽度', allowClear: true },
  },
];

const advancedFormSchema = [
  {
    fieldName: 'ext.memorandum',
    label: '备忘录',
    component: 'Textarea',
    help: '方便配置人员对特殊情况做备忘',
    componentProps: { placeholder: '请输入备忘录', allowClear: true },
  },
  {
    fieldName: 'ext.tableAlias',
    label: '表别名',
    component: 'Input',
    help: '有些自定义查询需要追加表别名',
    componentProps: { placeholder: '请输入表别名', allowClear: true },
  },
  {
    fieldName: 'ext.controlledFieldName',
    label: '被字段控制名',
    component: 'Input',
    help: '该字段被控制的表单字段名',
    componentProps: { placeholder: '请输入被字段控制名', allowClear: true },
  },
  {
    fieldName: 'ext.controlledFieldValue',
    label: '被字段控制值',
    component: 'Input',
    help: '被字段控制的表单字段值为该值时，才显示，多个则使用英文逗号分割',
    componentProps: { placeholder: '请输入被字段控制值', allowClear: true },
  },
  {
    fieldName: 'ext.storageType',
    label: '存储类型',
    component: 'ApiDict',
    componentProps: {
      code: 'dev_schema_field_storage_type',
      placeholder: '请选择存储类型',
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.excelColumnHandlerType',
    label: 'excel列处理类型',
    component: 'ApiDict',
    componentProps: {
      code: 'excel_column_handler',
      placeholder: '请选择excel列处理类型',
      allowClear: true,
    },
  },
];

const formBaseConfig = {
  showDefaultActions: false,
  layout: 'vertical' as const,
  commonConfig: { formItemClass: 'p-2' },
  handleValuesChange: createFormDesignerHandleValuesChange({
    emit: emits as (event: string, ...args: any[]) => void,
    props,
    currentRow,
    isSettingValues,
  }),
};
const [BasicForm, basicFormApi] = useVbenForm({
  ...formBaseConfig,
  wrapperClass: 'grid grid-cols-2 gap-2',
  commonConfig: { formItemClass: 'col-span-2' },
  schema: basicFormSchema,
});
const [DefaultValueForm, defaultValueFormApi] = useVbenForm({
  ...formBaseConfig,
  wrapperClass: 'grid grid-cols-2 gap-2',
  commonConfig: { formItemClass: 'col-span-2' },
  schema: defaultValueFormSchema,
});
const [DisplayForm, displayFormApi] = useVbenForm({
  ...formBaseConfig,
  wrapperClass: 'grid grid-cols-2 gap-2',
  commonConfig: { formItemClass: 'col-span-2 p-2' },
  schema: displayFormSchema,
});
const [SearchForm, searchFormApi] = useVbenForm({
  ...formBaseConfig,
  schema: searchFormSchema,
});
const [StyleForm, styleFormApi] = useVbenForm({
  ...formBaseConfig,
  schema: styleFormSchema,
});
const [AdvancedForm, advancedFormApi] = useVbenForm({
  ...formBaseConfig,
  schema: advancedFormSchema,
});

const allFormApis = [
  basicFormApi,
  defaultValueFormApi,
  displayFormApi,
  searchFormApi,
  styleFormApi,
  advancedFormApi,
];
const refreshForms = () => {
  isSettingValues.value = true;
  allFormApis.forEach((api) => {
    api.resetForm();
    api.setValues(currentRow.value);
  });
  isSettingValues.value = false;
};
onMounted(() => {
  if (props.currentIndex >= 0) refreshForms();
});
watch(
  () => props.currentIndex,
  () => {
    if (props.currentIndex >= 0) refreshForms();
  },
);
watch(
  () => currentRow.value.component,
  () => {
    if (props.currentIndex >= 0) refreshForms();
  },
);
</script>
<template>
  <div v-if="props.currentIndex >= 0" class="control-props-wrap">
    <Collapse v-model:active-key="activeKeys" :bordered="false">
      <Collapse.Panel key="basic" header="基础配置">
        <BasicForm />
      </Collapse.Panel>
      <Collapse.Panel key="defaultValue" header="默认值">
        <DefaultValueForm />
      </Collapse.Panel>
      <Collapse.Panel key="display" header="显示控制">
        <DisplayForm />
      </Collapse.Panel>
      <Collapse.Panel key="search" header="搜索配置">
        <SearchForm />
      </Collapse.Panel>
      <Collapse.Panel key="style" header="样式配置">
        <StyleForm />
      </Collapse.Panel>
      <Collapse.Panel key="advanced" header="高级配置">
        <AdvancedForm />
      </Collapse.Panel>
    </Collapse>
  </div>
  <div v-else class="flex h-full items-center justify-center">
    <div class="text-center">
      <div class="text-16 mb-4">请选择左侧表单</div>
    </div>
  </div>
</template>
