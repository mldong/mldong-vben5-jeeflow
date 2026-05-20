<script setup lang="ts">
import { useVbenForm } from '@vben/common-ui';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:value']);
const [BasicForm] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: {
    formItemClass: 'p-2',
  },
  schema: [
    {
      fieldName: 'layout',
      label: '表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择表单布局',
        isBtn: true,
        api: () => {
          return Promise.resolve([
            { label: '水平', value: 'horizontal' },
            { label: '垂直', value: 'vertical' },
            { label: '内联', value: 'inline' },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['layout'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'searchLayout',
      label: '搜索表单布局',
      component: 'ApiRadioGroup',
      defaultValue: 'horizontal',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择搜索表单布局',
        isBtn: true,
        api: () => {
          return Promise.resolve([
            { label: '水平', value: 'horizontal' },
            { label: '垂直', value: 'vertical' },
            { label: '内联', value: 'inline' },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['searchLayout'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'labelWidth',
      label: '标签宽度(px)',
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入标签宽度',
      },
      dependencies: {
        triggerFields: ['labelWidth'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'labelAlign',
      label: '标签对齐',
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择对齐方式',
        isBtn: true,
        api: () => {
          return Promise.resolve([
            { label: '左对齐', value: 'left' },
            { label: '右对齐', value: 'right' },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['labelAlign'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'searchLabelWidth',
      label: '搜索标签宽度(px)',
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入搜索标签宽度',
      },
      dependencies: {
        triggerFields: ['searchLabelWidth'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'searchLabelAlign',
      label: '搜索标签对齐',
      component: 'ApiRadioGroup',
      defaultValue: 'right',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择搜索标签对齐',
        isBtn: true,
        api: () => {
          return Promise.resolve([
            { label: '左对齐', value: 'left' },
            { label: '右对齐', value: 'right' },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['searchLabelAlign'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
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
      dependencies: {
        triggerFields: ['dialogWidth'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'title',
      label: '菜单标题',
      component: 'Input',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入菜单标题',
        allowClear: true,
      },
      dependencies: {
        triggerFields: ['title'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
    {
      fieldName: 'async',
      label: '异步元数据',
      component: 'ApiRadioGroup',
      defaultValue: true,
      help: '异步：进入页面通过接口获取元数据\n同步：只使用本地元数据',
      componentProps: {
        class: 'w-full',
        isBtn: true,
        api: () => {
          return Promise.resolve([
            { label: '异步', value: true },
            { label: '同步', value: false },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['async'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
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
        api: () => {
          return Promise.resolve([
            { label: '隐藏', value: true },
            { label: '显示', value: false },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['hideMenu'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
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
        api: () => {
          return Promise.resolve([
            { label: '是', value: true },
            { label: '否', value: false },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['ignoreSync'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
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
        api: () => {
          return Promise.resolve([
            { label: '是', value: true },
            { label: '否', value: false },
          ]);
        },
      },
      dependencies: {
        triggerFields: ['isCreateRoute'],
        trigger(values: any) {
          if (Object.keys(props.value || {}).length > 0) {
            emits('update:value', {
              ...props.value,
              ext: {
                ...props.value?.ext,
                ...values,
              },
            });
          }
        },
      },
    },
  ],
});
</script>
<template>
  <div><BasicForm /></div>
</template>
