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
      field: 'name',
      title: $t('dev.schemaGroup.groupName'),
      align: 'left',
      minWidth: 80,
    },
    { field: 'code', title: $t('dev.schemaGroup.uniqueCode'), minWidth: 80 },
    {
      field: 'icon',
      title: $t('dev.schemaGroup.icon'),
      width: 60,
      cellRender: {
        name: 'IconPicker',
      },
    },
    { field: 'sort', title: $t('dev.schemaGroup.sort'), width: 60 },
    { field: 'remark', title: $t('dev.schemaGroup.remark'), minWidth: 80 },
    {
      field: 'createTime',
      title: $t('dev.schemaGroup.createTime'),
      width: 140,
    },
    {
      field: 'updateTime',
      title: $t('dev.schemaGroup.updateTime'),
      width: 140,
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
      label: $t('dev.schemaGroup.groupName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaGroup.groupName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_code',
      label: $t('dev.schemaGroup.uniqueCode'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaGroup.uniqueCode'),
        }),
        allowClear: true,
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
      label: $t('dev.schemaGroup.id'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'name',
      label: $t('dev.schemaGroup.groupName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaGroup.groupName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('dev.schemaGroup.uniqueCode'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaGroup.uniqueCode'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'icon',
      label: $t('dev.schemaGroup.icon'),
      component: 'IconPicker',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaGroup.icon'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'sort',
      label: $t('dev.schemaGroup.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaGroup.sort'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: $t('dev.schemaGroup.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaGroup.remark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('dev.schemaGroup.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('dev.schemaGroup.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
