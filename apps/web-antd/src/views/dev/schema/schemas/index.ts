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
      field: 'schemaGroupId',
      title: $t('dev.schema.schemaGroup'),
      minWidth: 80,
      cellRender: {
        name: 'ApiSelect',
        props: {
          api: '/dev/schemaGroup/select',
        },
      },
    },
    { field: 'tableName', title: $t('dev.schema.tableName'), minWidth: 80 },
    { field: 'remark', title: $t('dev.schema.tableComment'), width: 80 },
    {
      field: 'tableType',
      title: $t('dev.schema.tableType'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'dev_schema_table_type',
        },
      },
    },
    {
      field: 'icon',
      title: $t('dev.schema.icon'),
      width: 60,
      cellRender: {
        name: 'IconPicker',
      },
    },
    { field: 'updateTime', title: $t('dev.schema.updateTime'), width: 140 },
    {
      width: 230,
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
      fieldName: 'm_LIKE_tableName',
      label: $t('dev.schema.tableName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.tableName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_remark',
      label: $t('dev.schema.tableComment'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.tableComment'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_tableType',
      label: $t('dev.schema.tableType'),
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.tableType'),
        }),
        code: 'dev_schema_table_type',
        allowClear: true,
        mode: 'multiple',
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
      fieldName: 'baseinfo',
      component: 'Divider',
      label: $t('dev.schema.baseinfo'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schema.baseinfo');
          },
        };
      },
    },
    {
      fieldName: 'id',
      label: $t('dev.schema.id'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'tableName',
      label: $t('dev.schema.tableName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.tableName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: $t('dev.schema.tableComment'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.tableComment'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'schemaGroupId',
      label: $t('dev.schema.schemaGroup'),
      component: 'ApiSelect',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.schemaGroup'),
        }),
        allowClear: true,
        api: '/dev/schemaGroup/select',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'tableType',
      label: $t('dev.schema.tableType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.tableType'),
        }),
        allowClear: true,
        code: 'dev_schema_table_type',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'formType',
      label: $t('dev.schema.formType'),
      component: 'ApiDict',
      labelWidth: 60,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.formType'),
        }),
        allowClear: true,
        code: 'dev_schema_form_type',
      },
      formItemClass: 'md:col-span-2 sm:col-span-1',
    },
    {
      fieldName: 'ext.dialogWidth',
      label: $t('dev.schema.dialogWidth'),
      component: 'Input',
      labelWidth: 120,
      help: $t('dev.schema.dialogWidthHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.dialogWidth'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-4 sm:col-span-1',
    },
    {
      fieldName: 'isTree',
      label: $t('dev.schema.isTree'),
      defaultValue: 0,
      component: 'ApiDict',
      componentProps: {
        code: 'yes_no',
        renderType: 'RadioGroup',
        isBtn: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'sort',
      label: $t('dev.schema.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', { field: $t('dev.schema.sort') }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'icon',
      label: $t('dev.schema.icon'),
      component: 'IconPicker',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.icon'),
        }),
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'otherRemark',
      label: $t('dev.schema.otherRemark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.otherRemark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'layoutProps',
      component: 'Divider',
      label: $t('dev.schema.layoutProps'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schema.layoutProps');
          },
        };
      },
    },
    {
      fieldName: 'ext.layout',
      label: $t('dev.schema.formLayout'),
      component: 'ApiSelect',
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.formLayout'),
        }),
        allowClear: true,
        api: () => {
          return Promise.resolve([
            { label: $t('dev.schema.layoutHorizontal'), value: 'horizontal' },
            { label: $t('dev.schema.layoutVertical'), value: 'vertical' },
            { label: $t('dev.schema.layoutInline'), value: 'inline' },
          ]);
        },
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'ext.searchLayout',
      label: $t('dev.schema.searchLayout'),
      component: 'ApiSelect',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schema.searchLayout'),
        }),
        allowClear: true,
        api: () => {
          return Promise.resolve([
            { label: $t('dev.schema.layoutHorizontal'), value: 'horizontal' },
            { label: $t('dev.schema.layoutVertical'), value: 'vertical' },
            { label: $t('dev.schema.layoutInline'), value: 'inline' },
          ]);
        },
      },
    },
    {
      fieldName: 'ext.labelWidth',
      label: $t('dev.schema.labelWidth'),
      component: 'Input',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.labelWidth'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.labelAlign',
      label: $t('dev.schema.labelAlign'),
      component: 'ApiSelect',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        class: 'w-full',
        placeholder: $t('dev.schema.alignPlaceholder'),
        allowClear: true,
        api: () => {
          return Promise.resolve([
            { label: $t('dev.schema.alignLeft'), value: 'left' },
            { label: $t('dev.schema.alignRight'), value: 'right' },
          ]);
        },
      },
    },
    {
      fieldName: 'ext.searchLabelWidth',
      label: $t('dev.schema.searchLabelWidth'),
      component: 'Input',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.labelWidth'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.searchLabelAlign',
      label: $t('dev.schema.searchLabelAlign'),
      component: 'ApiSelect',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        class: 'w-full',
        placeholder: $t('dev.schema.searchAlignPlaceholder'),
        allowClear: true,
        api: () => {
          return Promise.resolve([
            { label: $t('dev.schema.alignLeft'), value: 'left' },
            { label: $t('dev.schema.alignRight'), value: 'right' },
          ]);
        },
      },
    },
    {
      fieldName: 'extProps',
      component: 'Divider',
      label: $t('dev.schema.extProps'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schema.extProps');
          },
        };
      },
    },
    {
      fieldName: 'ext.title',
      label: $t('dev.schema.menuTitle'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schema.menuTitle'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'ext.async',
      label: $t('dev.schema.async'),
      component: 'RadioGroup',
      defaultValue: true,
      help: $t('dev.schema.asyncHelp'),
      componentProps: {
        optionType: 'button',
        buttonStyle: 'solid',
        options: [
          {
            label: $t('dev.schema.asyncOption'),
            value: true,
          },
          {
            label: $t('dev.schema.syncOption'),
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'ext.hideMenu',
      label: $t('dev.schema.hideMenu'),
      component: 'RadioGroup',
      defaultValue: false,
      componentProps: {
        optionType: 'button',
        buttonStyle: 'solid',
        options: [
          {
            label: $t('dev.schema.hideOption'),
            value: true,
          },
          {
            label: $t('dev.schema.showOption'),
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'ext.ignoreSync',
      label: $t('dev.schema.ignoreSync'),
      component: 'RadioGroup',
      defaultValue: true,
      componentProps: {
        optionType: 'button',
        buttonStyle: 'solid',
        options: [
          {
            label: $t('dev.schema.yes'),
            value: true,
          },
          {
            label: $t('dev.schema.no'),
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-4 sm:col-span-1',
    },
    {
      fieldName: 'ext.isCreateRoute',
      label: $t('dev.schema.isCreateRoute'),
      component: 'RadioGroup',
      defaultValue: true,
      componentProps: {
        optionType: 'button',
        buttonStyle: 'solid',
        options: [
          {
            label: $t('dev.schema.yes'),
            value: true,
          },
          {
            label: $t('dev.schema.no'),
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-8 sm:col-span-1',
    },
    {
      fieldName: 'ext.defaultAuthTypeList',
      label: $t('dev.schema.defaultAuthTypeList'),
      help: $t('dev.schema.defaultAuthTypeListHelp'),
      component: 'Select',
      formItemClass: 'md:col-span-12 sm:col-span-1',
      defaultValue: [
        'list',
        'save',
        'remove',
        'update',
        'detail',
        'export',
        'advSearch',
        'importTo',
        'downloadImportTemplate',
      ],
      labelWidth: 120,
      componentProps: {
        mode: 'tags',
        class: 'w-full',
        allowClear: true,
        options: [
          {
            label: $t('dev.schema.authList'),
            value: 'list',
          },
          {
            label: $t('dev.schema.authSave'),
            value: 'save',
          },
          {
            label: $t('dev.schema.authRemove'),
            value: 'remove',
          },
          {
            label: $t('dev.schema.authUpdate'),
            value: 'update',
          },
          {
            label: $t('dev.schema.authDetail'),
            value: 'detail',
          },
          {
            label: $t('dev.schema.authExport'),
            value: 'export',
          },
          {
            label: $t('dev.schema.authAdvSearch'),
            value: 'advSearch',
          },
          {
            label: $t('dev.schema.authImportTo'),
            value: 'importTo',
          },
          {
            label: $t('dev.schema.authDownloadImportTemplate'),
            value: 'downloadImportTemplate',
          },
        ],
      },
    },
    {
      fieldName: 'ext.customAuthTypeList',
      label: $t('dev.schema.customAuthTypeList'),
      help: $t('dev.schema.customAuthTypeListHelp'),
      labelWidth: 120,
      component: 'CustomAuthTypeList',
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'ext.customApiList',
      label: $t('dev.schema.customApiList'),
      help: $t('dev.schema.customApiListHelp'),
      labelWidth: 120,
      component: 'CustomApiList',
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'ext.actions',
      label: $t('dev.schema.actions'),
      labelWidth: 120,
      component: 'TableActionList',
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    // §4：多语言控件必须声明在台账表单 schema 里——台账提交的是 getValues() 白名单载荷，
    // 未在 schema 声明的 ext 子键会在回填阶段被丢掉 ⇒ 设计器里填了、台账保存一下就被抹平
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('dev.schema.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('dev.schema.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
