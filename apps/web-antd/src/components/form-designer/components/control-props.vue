<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';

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
    label: $t('dev.designer.componentType'),
    component: 'Select',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.componentType'),
      }),
      options: componentSelectOptions,
      showSearch: true,
    },
  },
  {
    fieldName: 'fieldName',
    label: $t('dev.designer.fieldName'),
    component: 'Input',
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
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.fieldRemark'),
      }),
    },
  },
  {
    fieldName: 'dataType',
    label: $t('dev.designer.dataType'),
    component: 'ApiDict',
    componentProps: {
      class: 'w-full',
      code: 'dev_schema_field_data_type',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.dataType'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'fieldSize',
    label: $t('dev.designer.fieldSize'),
    component: 'InputNumber',
    componentProps: {
      class: 'w-full',
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.fieldSize'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'isPrimary',
    label: $t('dev.designer.isPrimary'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'nullable',
    label: $t('dev.designer.nullable'),
    component: 'ApiDict',
    defaultValue: 1,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
];

const defaultValueFormSchema = [
  {
    fieldName: 'defaultValue',
    label: $t('dev.designer.defaultValue'),
    component: 'Textarea',
    formItemClass: 'col-span-1',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.defaultValue'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.placeholder',
    label: $t('dev.designer.placeholderText'),
    component: 'Input',
    formItemClass: 'col-span-1',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.placeholderText'),
      }),
      allowClear: true,
    },
  },
];

const displayFormSchema = [
  {
    fieldName: 'ext.required',
    label: $t('dev.designer.required'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.span',
    label: $t('dev.designer.span'),
    component: 'ApiRadioGroup',
    formItemClass: 'col-span-2',
    help: $t('dev.designer.spanHelp'),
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
    label: $t('dev.designer.addHide'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.editHide',
    label: $t('dev.designer.editHide'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.viewHide',
    label: $t('dev.designer.viewHide'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.listHide',
    label: $t('dev.designer.listHide'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.addDisabled',
    label: $t('dev.designer.addDisabled'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.editDisabled',
    label: $t('dev.designer.editDisabled'),
    component: 'ApiDict',
    defaultValue: 0,
    formItemClass: 'col-span-1',
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
];

const searchFormSchema = [
  {
    fieldName: 'ext.search',
    label: $t('dev.designer.searchable'),
    component: 'ApiDict',
    defaultValue: 0,
    componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  },
  {
    fieldName: 'ext.searchType',
    label: $t('dev.designer.searchType'),
    component: 'Select',
    componentProps: {
      class: 'w-full',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.searchType'),
      }),
      allowClear: true,
      options: [
        { label: $t('dev.designer.searchTypeEq'), value: 'EQ' },
        { label: $t('dev.designer.searchTypeIn'), value: 'IN' },
        { label: $t('dev.designer.searchTypeLike'), value: 'LIKE' },
        { label: $t('dev.designer.searchTypeBt'), value: 'BT' },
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
    label: $t('dev.designer.searchSpan'),
    component: 'InputNumber',
    componentProps: {
      class: 'w-full',
      min: 1,
      max: 24,
      placeholder: $t('dev.designer.searchSpanPlaceholder'),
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
    label: $t('dev.designer.description'),
    component: 'Input',
    formItemClass: 'col-span-1',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.description'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.help',
    label: $t('dev.designer.help'),
    component: 'Input',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.help'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.labelWidth',
    label: $t('dev.designer.labelWidth'),
    component: 'Input',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.labelWidth'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.searchLabelWidth',
    label: $t('dev.designer.searchLabelWidth'),
    component: 'Input',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.searchLabelWidth'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.width',
    label: $t('dev.designer.columnWidth'),
    component: 'Input',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.columnWidth'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.minWidth',
    label: $t('dev.designer.columnMinWidth'),
    component: 'Input',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.columnMinWidth'),
      }),
      allowClear: true,
    },
  },
];

const advancedFormSchema = [
  {
    fieldName: 'ext.memorandum',
    label: $t('dev.designer.memorandum'),
    component: 'Textarea',
    help: $t('dev.designer.memorandumHelp'),
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.memorandum'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.tableAlias',
    label: $t('dev.designer.tableAlias'),
    component: 'Input',
    help: $t('dev.designer.tableAliasHelp'),
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.tableAlias'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.controlledFieldName',
    label: $t('dev.designer.controlledFieldName'),
    component: 'Input',
    help: $t('dev.designer.controlledFieldNameHelp'),
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.controlledFieldName'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.controlledFieldValue',
    label: $t('dev.designer.controlledFieldValue'),
    component: 'Input',
    help: $t('dev.designer.controlledFieldValueHelp'),
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.controlledFieldValue'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.storageType',
    label: $t('dev.designer.storageType'),
    component: 'ApiDict',
    componentProps: {
      code: 'dev_schema_field_storage_type',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.storageType'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.excelColumnHandlerType',
    label: $t('dev.designer.excelColumnHandlerType'),
    component: 'ApiDict',
    componentProps: {
      code: 'excel_column_handler',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.excelColumnHandlerType'),
      }),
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
      <Collapse.Panel key="basic" :header="$t('dev.designer.basicConfig')">
        <BasicForm />
      </Collapse.Panel>
      <Collapse.Panel
        key="defaultValue"
        :header="$t('dev.designer.defaultValue')"
      >
        <DefaultValueForm />
      </Collapse.Panel>
      <Collapse.Panel key="display" :header="$t('dev.designer.displayConfig')">
        <DisplayForm />
      </Collapse.Panel>
      <Collapse.Panel key="search" :header="$t('dev.designer.searchConfig')">
        <SearchForm />
      </Collapse.Panel>
      <Collapse.Panel key="style" :header="$t('dev.designer.styleConfig')">
        <StyleForm />
      </Collapse.Panel>
      <Collapse.Panel
        key="advanced"
        :header="$t('dev.designer.advancedConfig')"
      >
        <AdvancedForm />
      </Collapse.Panel>
    </Collapse>
  </div>
  <div v-else class="flex h-full items-center justify-center">
    <div class="text-center">
      <div class="text-16 mb-4">{{ $t('dev.designer.selectLeftForm') }}</div>
    </div>
  </div>
</template>
