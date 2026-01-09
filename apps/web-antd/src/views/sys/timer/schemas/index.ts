import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';
// 表格参数定义
export const gridSchemas: VxeGridProps<any> = {
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
  },
  columns: [
    { type: 'checkbox', width: 60 },
    { field: 'actionClass', title: '类名', minWidth: 80 },
    { field: 'cron', title: '默认表达式', minWidth: 80 },
    { field: 'redisCron', title: '当前表达式', minWidth: 80 },
    {
      field: 'state',
      title: '状态',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_timer_state',
        },
      },
    },
    { field: 'remark', title: '备注', minWidth: 80 },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
};
// 搜索表单参数定义
export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'keywords',
      label: '关键字',
      componentProps: {
        placeholder: '请输入关键字',
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_state',
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        code: 'sys_timer_state',
        renderType: 'Select',
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_enabled',
      label: '是否启用',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        code: 'sys_timer_state',
        renderType: 'Select',
      },
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1', // 24栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'id',
      label: '参数配置ID',
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'timerName',
      label: '唯一编码',
      component: 'Input',
      componentProps: {
        placeholder: '请输入唯一编码',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'actionClass',
      label: '类名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入类名',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'state',
      label: '状态',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择',
        code: 'sys_timer_state',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'cron',
      label: '默认表达式',
      component: 'Input',
      componentProps: {
        placeholder: '请输入默认表达式',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'redisCron',
      label: '当前表达式',
      component: 'Input',
      help: '仅暂时状态可编辑，表达式说明：秒 分 时 日 月 周 年(可选)',
      componentProps: {
        placeholder: '请输入表达式',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        disabled(values) {
          // 运行状态不允许修改
          return values.state === 1;
        },
        triggerFields: ['state'],
      },
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Input',
      componentProps: {
        placeholder: '请输入备注',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
  ],
};
