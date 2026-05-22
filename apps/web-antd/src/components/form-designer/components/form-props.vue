<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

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
      label: '图标',
      component: 'IconPicker',
      componentProps: {
        placeholder: '请选择图标',
      },
    },
    {
      fieldName: 'formType',
      label: '表单类型',
      component: 'ApiDict',
      componentProps: {
        code: 'dev_schema_form_type',
        placeholder: '请选择表单类型',
        allowClear: true,
      },
    },
    {
      fieldName: 'isTree',
      label: '是否树表',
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
      label: '排序',
      component: 'InputNumber',
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入排序',
        allowClear: true,
      },
    },
    {
      fieldName: 'otherRemark',
      label: '额外说明',
      component: 'Textarea',
      formItemClass: 'col-span-2',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入额外说明',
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
      label: '表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '水平', value: 'horizontal' },
            { label: '垂直', value: 'vertical' },
            { label: '内联', value: 'inline' },
          ]),
      },
    },
    {
      fieldName: 'labelWidth',
      label: '标签宽度(px)',
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入标签宽度',
        allowClear: true,
      },
    },
    {
      fieldName: 'labelAlign',
      label: '标签对齐',
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '左对齐', value: 'left' },
            { label: '右对齐', value: 'right' },
          ]),
      },
    },
    {
      fieldName: 'searchLayout',
      label: '搜索表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '水平', value: 'horizontal' },
            { label: '垂直', value: 'vertical' },
            { label: '内联', value: 'inline' },
          ]),
      },
    },
    {
      fieldName: 'searchLabelWidth',
      label: '搜索标签宽度(px)',
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入搜索标签宽度',
        allowClear: true,
      },
    },
    {
      fieldName: 'searchLabelAlign',
      label: '搜索标签对齐',
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '左对齐', value: 'left' },
            { label: '右对齐', value: 'right' },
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
      label: '菜单标题',
      component: 'Input',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入菜单标题',
        allowClear: true,
      },
    },
    {
      fieldName: 'dialogWidth',
      label: '弹窗宽度',
      component: 'Input',
      help: '如：500px、50%',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入弹窗宽度',
        allowClear: true,
      },
    },
    {
      fieldName: 'hideMenu',
      label: '隐藏菜单',
      component: 'ApiRadioGroup',
      defaultValue: false,
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '隐藏', value: true },
            { label: '显示', value: false },
          ]),
      },
    },
    {
      fieldName: 'isCreateRoute',
      label: '生成路由',
      component: 'ApiRadioGroup',
      defaultValue: true,
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '是', value: true },
            { label: '否', value: false },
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
      label: '异步元数据',
      component: 'ApiRadioGroup',
      defaultValue: true,
      formItemClass: 'col-span-1',
      help: '异步：进入页面通过接口获取元数据\n同步：只使用本地元数据',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '异步', value: true },
            { label: '同步', value: false },
          ]),
      },
    },
    {
      fieldName: 'ignoreSync',
      label: '忽略同步',
      component: 'ApiRadioGroup',
      defaultValue: true,
      formItemClass: 'col-span-1',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () =>
          Promise.resolve([
            { label: '是', value: true },
            { label: '否', value: false },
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
      <CollapsePanel key="baseinfo" header="基础信息">
        <BaseInfoForm />
      </CollapsePanel>
      <CollapsePanel key="layout" header="布局配置">
        <LayoutForm />
      </CollapsePanel>
      <CollapsePanel key="menu" header="菜单与弹窗">
        <MenuForm />
      </CollapsePanel>
      <CollapsePanel key="advanced" header="高级设置">
        <AdvancedForm />
      </CollapsePanel>
    </Collapse>
  </div>
</template>
