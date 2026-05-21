<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Collapse, CollapsePanel } from 'ant-design-vue';

import { createFormDesignerHandleValuesChange } from '../utils/form-designer-props';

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

// ==================== 布局配置 ====================
const [LayoutForm, layoutApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: { formItemClass: 'p-2' },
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
      fieldName: 'labelWidth',
      label: '标签宽度(px)',
      component: 'InputNumber',
      componentProps: { class: 'w-full', placeholder: '请输入标签宽度' },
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
      fieldName: 'searchLabelWidth',
      label: '搜索标签宽度(px)',
      component: 'InputNumber',
      componentProps: { class: 'w-full', placeholder: '请输入搜索标签宽度' },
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
  commonConfig: { formItemClass: 'p-2' },
  handleValuesChange,
  schema: [
    {
      fieldName: 'title',
      label: '菜单标题',
      component: 'Input',
      formItemClass: 'col-span-2 p-2',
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
  commonConfig: { formItemClass: 'p-2' },
  handleValuesChange,
  schema: [
    {
      fieldName: 'async',
      label: '异步元数据',
      component: 'ApiRadioGroup',
      defaultValue: true,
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
const allFormApis = [layoutApi, menuApi, advancedApi];
const refreshForms = () => {
  nextTick(() => {
    isSettingValues.value = true;
    allFormApis.forEach((api) => {
      api.resetForm();
      api.setValues(props.value?.ext || {});
    });
    // 延迟重置标志，确保 setValues 的 handleValuesChange 先执行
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
