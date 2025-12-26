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
    {
      field: 'groupCode',
      title: '所属分组',
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_config_group_code',
        },
      },
    },
    { field: 'name', title: '配置名称', minWidth: 80 },
    { field: 'code', title: '唯一编码', minWidth: 80 },
    { field: 'content', title: '参数值', minWidth: 80 },
    {
      field: 'isSys',
      title: '系统参数',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    {
      field: 'enabled',
      title: '是否启用',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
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
      fieldName: 'm_LIKE_name',
      label: '配置名称',
      componentProps: {
        placeholder: '请输入配置名称',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_code',
      label: '唯一编码',
      componentProps: {
        placeholder: '请输入唯一编码',
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_isSys',
      label: '系统参数',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        code: 'yes_no',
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
        code: 'yes_no',
        renderType: 'Select',
      },
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1', // 24栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-0 pt-0',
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
      fieldName: 'groupCode',
      label: '所属分组',
      component: 'ApiDict',
      defaultValue: 'default',
      componentProps: {
        placeholder: '请选择所属分组',
        code: 'sys_config_group_code',
        renderType: 'Select',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'name',
      label: '配置名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入配置名称',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: '唯一编码',
      component: 'Input',
      componentProps: {
        placeholder: '请输入唯一编码',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'content',
      label: '参数值',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入参数值',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'isSys',
      label: '系统参数',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择',
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'enabled',
      label: '是否启用',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择是否启用',
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入备注',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
