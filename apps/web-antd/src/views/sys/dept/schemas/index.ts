import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { SUPPORT_LANGUAGES } from '@vben/constants';
import { $t } from '@vben/locales';

// 后端 DeptParam.leaderIds 是逗号分隔串，UserSelect 要 ID 数组；Go 系栈空值时该键整个不下发
export function parseLeaderIds(value: any): string[] {
  return (Array.isArray(value) ? value : String(value ?? '').split(',')).filter(
    Boolean,
  );
}

export function stringifyLeaderIds(value: any): string {
  return parseLeaderIds(value).join(',');
}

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
      title: $t('sys.dept.deptName'),
      treeNode: true,
      align: 'left',
      minWidth: 80,
    },
    { field: 'code', title: $t('sys.dept.uniqueCode'), minWidth: 80 },
    { field: 'sort', title: $t('sys.dept.sort'), width: 80 },
    {
      width: 220,
      title: $t('common.operation'),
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
      label: $t('sys.dept.deptId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'parentId',
      label: $t('sys.dept.parentDept'),
      component: 'ApiTreeSelect',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.dept.parentDept'),
        }),
        allowClear: true,
        api: '/sys/dept/tree',
        labelField: 'name',
        valueField: 'id',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'name',
      label: $t('sys.dept.deptName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dept.deptName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.dept.uniqueCode'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dept.uniqueCode'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.dept.enabled'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.dept.enabled'),
        }),
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'sort',
      label: $t('sys.dept.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dept.sort'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'leaderIds',
      label: $t('sys.dept.deptLeader'),
      component: 'UserSelect',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.dept.deptLeader'),
        }),
        multiple: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'mainLeaderId',
      label: $t('sys.dept.deputyLeader'),
      component: 'UserSelect',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.dept.deputyLeader'),
        }),
        multiple: false,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: $t('sys.dept.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dept.remark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('sys.dept.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('sys.dept.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
