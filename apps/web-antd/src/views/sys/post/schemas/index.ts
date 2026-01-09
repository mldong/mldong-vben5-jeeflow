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
    { field: 'name', title: '岗位名称', minWidth: 80 },
    { field: 'code', title: '唯一编码', minWidth: 80 },
    { field: 'sort', title: '排序', width: 80 },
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
      fieldName: 'm_LIKE_name',
      label: '岗位名称',
      componentProps: {
        placeholder: '请输入岗位名称',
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
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'id',
      label: '岗位ID',
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'name',
      label: '岗位名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入岗位名称',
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
      fieldName: 'sort',
      label: '排序',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入排序',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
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
    // {
    //   fieldName: 'attachment1',
    //   label: '附件',
    //   component: 'Upload',
    //   help: '分片上传',
    //   componentProps: {
    //     listType: 'text',
    //     multipart: true,
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    // {
    //   fieldName: 'attachment2',
    //   label: '附件',
    //   component: 'Upload',
    //   help: 'picture',
    //   componentProps: {
    //     listType: 'picture',
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    // {
    //   fieldName: 'attachment3',
    //   label: '附件',
    //   help: 'picture-card',
    //   component: 'Upload',
    //   componentProps: {
    //     listType: 'picture-card',
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    // {
    //   fieldName: 'cascader',
    //   label: '级联',
    //   component: 'ApiCascader',
    //   componentProps: {
    //     api: '/sys/dept/tree',
    //     labelField: 'name',
    //     valueField: 'id',
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
  ],
};
