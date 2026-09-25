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
    {
      field: 'groupCode',
      title: $t('sys.dict.groupCode'),
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_dict_group_code',
        },
      },
    },
    { field: 'name', title: $t('sys.dict.dictName'), minWidth: 80 },
    { field: 'code', title: $t('sys.dict.uniqueCode'), minWidth: 80 },
    { field: 'sort', title: $t('sys.dict.sort'), width: 80 },
    {
      field: 'dataType',
      title: $t('sys.dict.dataType'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_dict_data_type',
        },
      },
    },
    {
      field: 'enabled',
      title: $t('sys.dict.enabled'),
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
      component: 'ApiDict',
      fieldName: 'm_IN_groupCode',
      label: $t('sys.dict.groupCode'),
      componentProps: {
        placeholder: $t('sys.dict.selectPlaceholder'),
        allowClear: true,
        code: 'sys_config_group_code',
        renderType: 'Select',
        mode: 'multiple',
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_name',
      label: $t('sys.dict.dictName'),
      componentProps: {
        placeholder: $t('sys.dict.nameSearchPlaceholder'),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_code',
      label: $t('sys.dict.uniqueCode'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dict.uniqueCode'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_enabled',
      label: $t('sys.dict.enabled'),
      componentProps: {
        placeholder: $t('sys.dict.selectPlaceholder'),
        allowClear: true,
        code: 'yes_no',
        renderType: 'Select',
      },
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols:1', // 24栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'id',
      label: $t('sys.dict.dictId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'groupCode',
      label: $t('sys.dict.groupCode'),
      component: 'ApiDict',
      defaultValue: 'default',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.dict.groupCode'),
        }),
        code: 'sys_dict_group_code',
        renderType: 'Select',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'name',
      label: $t('sys.dict.dictName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dict.dictName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.dict.uniqueCode'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dict.uniqueCode'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'dataType',
      label: $t('sys.dict.dataType'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('sys.dict.selectPlaceholder'),
        code: 'sys_dict_data_type',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.dict.enabled'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.dict.enabled'),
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
      label: $t('sys.dict.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dict.sort'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: $t('sys.dict.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.dict.remark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('sys.dict.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('sys.dict.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
