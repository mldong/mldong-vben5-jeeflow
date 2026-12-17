import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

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
    {
      field: 'groupCode',
      title: $t('sys.config.groupCode'),
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_config_group_code',
        },
      },
    },
    { field: 'name', title: $t('sys.config.configName'), minWidth: 80 },
    { field: 'code', title: $t('sys.config.uniqueCode'), minWidth: 80 },
    { field: 'content', title: $t('sys.config.content'), minWidth: 80 },
    {
      field: 'isSys',
      title: $t('sys.config.isSys'),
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
      title: $t('sys.config.enabled'),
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
      label: $t('sys.config.configName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.config.configName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_code',
      label: $t('sys.config.uniqueCode'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.config.uniqueCode'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_isSys',
      label: $t('sys.config.isSys'),
      componentProps: {
        placeholder: $t('sys.config.pleaseSelect'),
        allowClear: true,
        code: 'yes_no',
        renderType: 'Select',
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_enabled',
      label: $t('sys.config.enabled'),
      componentProps: {
        placeholder: $t('sys.config.pleaseSelect'),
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
      label: $t('sys.config.configId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'groupCode',
      label: $t('sys.config.groupCode'),
      component: 'ApiDict',
      defaultValue: 'default',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.config.groupCode'),
        }),
        code: 'sys_config_group_code',
        renderType: 'Select',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'name',
      label: $t('sys.config.configName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.config.configName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.config.uniqueCode'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.config.uniqueCode'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'content',
      label: $t('sys.config.content'),
      component: 'ConfigValueEditor',
      componentProps: (values: any) => ({
        code: values?.code,
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.config.content'),
        }),
        allowClear: true,
      }),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'isSys',
      label: $t('sys.config.isSys'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('sys.config.pleaseSelect'),
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.config.enabled'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.config.enabled'),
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
      label: $t('sys.config.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.config.remark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
