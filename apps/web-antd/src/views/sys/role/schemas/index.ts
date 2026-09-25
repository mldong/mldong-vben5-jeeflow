import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { SUPPORT_LANGUAGES } from '@vben/constants';
import { $t } from '@vben/locales';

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
    { field: 'name', title: $t('sys.role.roleName'), minWidth: 80 },
    { field: 'code', title: $t('sys.role.code'), minWidth: 80 },
    {
      field: 'roleType',
      title: $t('sys.role.roleType'),
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_role_role_type',
        },
      },
    },
    {
      field: 'enabled',
      title: $t('sys.role.enabled'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    { field: 'sort', title: $t('sys.role.sort'), width: 80 },
    { field: 'remark', title: $t('sys.user.remark'), minWidth: 80 },
    {
      width: 250,
      title: $t('common.operation'),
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
      label: $t('sys.role.roleName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.roleName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_code',
      label: $t('sys.role.code'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.code'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_enabled',
      label: $t('sys.role.enabled'),
      componentProps: {
        placeholder: $t('sys.role.pleaseSelect'),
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
      label: $t('sys.role.roleId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'appCode',
      label: $t('sys.role.appCode'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['appCode'],
      },
    },
    {
      fieldName: 'name',
      label: $t('sys.role.roleName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.roleName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.role.code'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.code'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'roleType',
      label: $t('sys.role.roleType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.role.roleType'),
        }),
        allowClear: true,
        code: 'sys_role_role_type',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'sort',
      label: $t('sys.role.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.sort'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.role.enabled'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.role.enabled'),
        }),
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'remark',
      label: $t('sys.user.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.remark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('sys.role.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('sys.role.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
