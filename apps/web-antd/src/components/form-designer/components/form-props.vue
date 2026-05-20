<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Collapse, CollapsePanel } from 'ant-design-vue';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:value']);
const activeKey = ref(['layout']);

const triggerUpdate = (values: any) => {
  if (Object.keys(props.value || {}).length > 0) {
    emits('update:value', {
      ...props.value,
      ext: {
        ...props.value?.ext,
        ...values,
      },
    });
  }
};

// ==================== 布局配置 ====================
const [LayoutForm, layoutApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: { formItemClass: 'p-2' },
  schema: [
    {
      fieldName: 'layout',
      label: '表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '水平', value: 'horizontal' },
          { label: '垂直', value: 'vertical' },
          { label: '内联', value: 'inline' },
        ]),
      },
      dependencies: { triggerFields: ['layout'], trigger: triggerUpdate },
    },
    {
      fieldName: 'searchLayout',
      label: '搜索表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '水平', value: 'horizontal' },
          { label: '垂直', value: 'vertical' },
          { label: '内联', value: 'inline' },
        ]),
      },
      dependencies: { triggerFields: ['searchLayout'], trigger: triggerUpdate },
    },
    {
      fieldName: 'labelWidth',
      label: '标签宽度(px)',
      component: 'InputNumber',
      componentProps: { class: 'w-full', placeholder: '请输入标签宽度' },
      dependencies: { triggerFields: ['labelWidth'], trigger: triggerUpdate },
    },
    {
      fieldName: 'labelAlign',
      label: '标签对齐',
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '左对齐', value: 'left' },
          { label: '右对齐', value: 'right' },
        ]),
      },
      dependencies: { triggerFields: ['labelAlign'], trigger: triggerUpdate },
    },
    {
      fieldName: 'searchLabelWidth',
      label: '搜索标签宽度(px)',
      component: 'InputNumber',
      componentProps: { class: 'w-full', placeholder: '请输入搜索标签宽度' },
      dependencies: { triggerFields: ['searchLabelWidth'], trigger: triggerUpdate },
    },
    {
      fieldName: 'searchLabelAlign',
      label: '搜索标签对齐',
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '左对齐', value: 'left' },
          { label: '右对齐', value: 'right' },
        ]),
      },
      dependencies: { triggerFields: ['searchLabelAlign'], trigger: triggerUpdate },
    },
  ],
});

// ==================== 菜单与弹窗 ====================
const [MenuForm, menuApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: { formItemClass: 'p-2' },
  schema: [
    {
      fieldName: 'title',
      label: '菜单标题',
      component: 'Input',
      formItemClass: 'col-span-2 p-2',
      componentProps: { class: 'w-full', placeholder: '请输入菜单标题', allowClear: true },
      dependencies: { triggerFields: ['title'], trigger: triggerUpdate },
    },
    {
      fieldName: 'dialogWidth',
      label: '弹窗宽度',
      component: 'Input',
      help: '如：500px、50%',
      componentProps: { class: 'w-full', placeholder: '请输入弹窗宽度', allowClear: true },
      dependencies: { triggerFields: ['dialogWidth'], trigger: triggerUpdate },
    },
    {
      fieldName: 'hideMenu',
      label: '隐藏菜单',
      component: 'ApiRadioGroup',
      defaultValue: false,
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '隐藏', value: true },
          { label: '显示', value: false },
        ]),
      },
      dependencies: { triggerFields: ['hideMenu'], trigger: triggerUpdate },
    },
    {
      fieldName: 'isCreateRoute',
      label: '生成路由',
      component: 'ApiRadioGroup',
      defaultValue: true,
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '是', value: true },
          { label: '否', value: false },
        ]),
      },
      dependencies: { triggerFields: ['isCreateRoute'], trigger: triggerUpdate },
    },
  ],
});

// ==================== 高级设置 ====================
const [AdvancedForm, advancedApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: { formItemClass: 'p-2' },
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
        api: () => Promise.resolve([
          { label: '异步', value: true },
          { label: '同步', value: false },
        ]),
      },
      dependencies: { triggerFields: ['async'], trigger: triggerUpdate },
    },
    {
      fieldName: 'ignoreSync',
      label: '忽略同步',
      component: 'ApiRadioGroup',
      defaultValue: true,
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => Promise.resolve([
          { label: '是', value: true },
          { label: '否', value: false },
        ]),
      },
      dependencies: { triggerFields: ['ignoreSync'], trigger: triggerUpdate },
    },
  ],
});

// 刷新所有表单
const allFormApis = [layoutApi, menuApi, advancedApi];
const refreshForms = () => {
  nextTick(() => {
    allFormApis.forEach((api) => {
      api.resetForm();
      api.setValues(props.value?.ext || {});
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
