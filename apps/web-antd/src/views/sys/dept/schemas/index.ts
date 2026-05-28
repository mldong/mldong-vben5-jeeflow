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
    {
      field: 'name',
      title: '部门名称',
      treeNode: true,
      align: 'left',
      minWidth: 80,
    },
    { field: 'code', title: '唯一编码', minWidth: 80 },
    { field: 'sort', title: '排序', width: 80 },
    {
      width: 220,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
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
      label: '部门ID',
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'parentId',
      label: '所属上级',
      component: 'ApiTreeSelect',
      componentProps: {
        placeholder: '请选择所属上级',
        allowClear: true,
        api: '/sys/dept/tree',
        labelField: 'name',
        valueField: 'id',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'name',
      label: '部门名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入部门名称',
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
      fieldName: 'leaderIdList',
      label: '部门负责人',
      component: 'UserSelect',
      dependencies: {
        triggerFields: ['id'],
        componentProps(values: any) {
          // 编辑模式：限制当前部门及上级部门
          if (values.id) {
            return {
              placeholder: '请选择部门负责人',
              multiple: true,
              scope: 'currentAndParent',
              defaultDeptId: values.id,
            };
          }
          // 新增模式：限制父部门及上级部门
          return {
            placeholder: '请选择部门负责人',
            multiple: true,
            scope: 'currentAndParent',
            defaultParentDeptId: values.parentId,
          };
        },
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'mainLeaderId',
      label: '分管领导',
      component: 'UserSelect',
      dependencies: {
        triggerFields: ['id'],
        componentProps(values: any) {
          // 编辑模式：限制当前部门及上级部门
          if (values.id) {
            return {
              placeholder: '请选择分管领导',
              multiple: false,
              scope: 'currentAndParent',
              defaultDeptId: values.id,
            };
          }
          // 新增模式：限制父部门及上级部门
          return {
            placeholder: '请选择分管领导',
            multiple: false,
            scope: 'currentAndParent',
            defaultParentDeptId: values.parentId,
          };
        },
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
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
