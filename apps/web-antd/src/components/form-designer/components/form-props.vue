<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Collapse, CollapsePanel } from 'ant-design-vue';

import {
  createFormDesignerHandleValuesChange,
  FORM_DESIGNER_TOP_LEVEL_FIELDS,
} from '../utils/form-designer-props';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:value']);
const activeKey = ref(['layout']);

// 标记是否正在 setValues，防止 handleValuesChange 误触发
const isSettingValues = ref(false);

// 统一的 handleValuesChange 回调
const handleValuesChange = createFormDesignerHandleValuesChange({
  emit: emits as (event: string, ...args: any[]) => void,
  props,
  isSettingValues,
});

// ==================== 基础信息 ====================
const [BaseInfoForm, baseInfoApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  wrapperClass: 'grid grid-cols-2 gap-2',
  commonConfig: { formItemClass: 'col-span-2 p-2' },
  handleValuesChange,
  schema: [
    {
      fieldName: 'icon',
      label: $t('dev.designer.icon'),
      component: 'IconPicker',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.designer.icon'),
        }),
      },
    },
    {
      fieldName: 'formType',
      label: $t('dev.designer.formType'),
      component: 'ApiDict',
      componentProps: {
        code: 'dev_schema_form_type',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.designer.formType'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'isTree',
      label: $t('dev.designer.isTree'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'sort',
      label: $t('dev.designer.sort'),
      component: 'InputNumber',
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.designer.sort'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'otherRemark',
      label: $t('dev.designer.extraDescription'),
      component: 'Textarea',
      formItemClass: 'col-span-2',
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.designer.extraDescription'),
        }),
        allowClear: true,
      },
    },
  ],
});

// ==================== 布局配置 ====================
const [LayoutForm, layoutApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  wrapperClass: 'grid grid-cols-1 gap-2',
  commonConfig: { formItemClass: 'col-span-1 p-2' },
  handleValuesChange,
  schema: [
    {
      fieldName: 'layout',
      label: $t('dev.designer.formLayout'),
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.layoutHorizontal'), value: 'horizontal' },
            { label: $t('dev.designer.layoutVertical'), value: 'vertical' },
            { label: $t('dev.designer.layoutInline'), value: 'inline' },
          ]),
      },
    },
    {
      fieldName: 'labelWidth',
      label: $t('dev.designer.labelWidthPx'),
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: $t('dev.designer.labelWidthPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'labelAlign',
      label: $t('dev.designer.labelAlign'),
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.alignLeft'), value: 'left' },
            { label: $t('dev.designer.alignRight'), value: 'right' },
          ]),
      },
    },
    {
      fieldName: 'searchLayout',
      label: $t('dev.designer.searchLayout'),
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.layoutHorizontal'), value: 'horizontal' },
            { label: $t('dev.designer.layoutVertical'), value: 'vertical' },
            { label: $t('dev.designer.layoutInline'), value: 'inline' },
          ]),
      },
    },
    {
      fieldName: 'searchLabelWidth',
      label: $t('dev.designer.searchLabelWidthPx'),
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: $t('dev.designer.searchLabelWidthPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'searchLabelAlign',
      label: $t('dev.designer.searchLabelAlign'),
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.alignLeft'), value: 'left' },
            { label: $t('dev.designer.alignRight'), value: 'right' },
          ]),
      },
    },
  ],
});

// ==================== 菜单与弹窗 ====================
const [MenuForm, menuApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  wrapperClass: 'grid grid-cols-2 gap-2',
  commonConfig: { formItemClass: 'col-span-2 p-2' },
  handleValuesChange,
  schema: [
    {
      fieldName: 'title',
      label: $t('dev.designer.menuTitle'),
      component: 'Input',
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.designer.menuTitle'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'dialogWidth',
      label: $t('dev.designer.dialogWidth'),
      component: 'Input',
      help: $t('dev.designer.dialogWidthHelp'),
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.designer.dialogWidth'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'hideMenu',
      label: $t('dev.designer.hideMenu'),
      component: 'ApiRadioGroup',
      defaultValue: false,
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.hide'), value: true },
            { label: $t('dev.designer.show'), value: false },
          ]),
      },
    },
    {
      fieldName: 'isCreateRoute',
      label: $t('dev.designer.createRoute'),
      component: 'ApiRadioGroup',
      defaultValue: true,
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.yes'), value: true },
            { label: $t('dev.designer.no'), value: false },
          ]),
      },
    },
  ],
});

// ==================== 高级设置 ====================
const [AdvancedForm, advancedApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  wrapperClass: 'grid grid-cols-2 gap-2',
  commonConfig: { formItemClass: 'col-span-2 p-2' },
  handleValuesChange,
  schema: [
    {
      fieldName: 'async',
      label: $t('dev.designer.asyncMetadata'),
      component: 'ApiRadioGroup',
      defaultValue: true,
      formItemClass: 'col-span-1',
      help: $t('dev.designer.asyncMetadataHelp'),
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.async'), value: true },
            { label: $t('dev.designer.sync'), value: false },
          ]),
      },
    },
    {
      fieldName: 'ignoreSync',
      label: $t('dev.designer.ignoreSync'),
      component: 'ApiRadioGroup',
      defaultValue: true,
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: $t('dev.designer.yes'), value: true },
            { label: $t('dev.designer.no'), value: false },
          ]),
      },
    },
  ],
});

// 刷新所有表单
const refreshForms = () => {
  nextTick(() => {
    isSettingValues.value = true;

    // 基础信息表单：需要同时设置顶层字段和 ext 字段
    const baseInfoValues: Record<string, any> = {};
    FORM_DESIGNER_TOP_LEVEL_FIELDS.forEach((field) => {
      baseInfoValues[field] = props.value?.[field];
    });
    // 合并 ext 字段
    const ext = props.value?.ext || {};
    Object.keys(ext).forEach((key) => {
      if (FORM_DESIGNER_TOP_LEVEL_FIELDS.includes(key)) {
        // 这个 key 在 ext 中也可能有值，但优先使用顶层
      }
    });
    baseInfoApi.setValues(baseInfoValues);

    // 布局配置表单：设置 ext 字段
    layoutApi.setValues(ext);

    // 菜单与弹窗表单：设置 ext 字段
    menuApi.setValues(ext);

    // 高级设置表单：设置 ext 字段
    advancedApi.setValues(ext);

    // 延迟重置标志
    nextTick(() => {
      isSettingValues.value = false;
    });
  });
};
watch(() => props.value, refreshForms, { immediate: true });
</script>
<template>
  <div>
    <Collapse v-model:active-key="activeKey">
      <CollapsePanel key="baseinfo" :header="$t('dev.designer.baseInfo')">
        <BaseInfoForm />
      </CollapsePanel>
      <CollapsePanel key="layout" :header="$t('dev.designer.layoutConfig')">
        <LayoutForm />
      </CollapsePanel>
      <CollapsePanel key="menu" :header="$t('dev.designer.menuAndDialog')">
        <MenuForm />
      </CollapsePanel>
      <CollapsePanel
        key="advanced"
        :header="$t('dev.designer.advancedSettings')"
      >
        <AdvancedForm />
      </CollapsePanel>
    </Collapse>
  </div>
</template>
