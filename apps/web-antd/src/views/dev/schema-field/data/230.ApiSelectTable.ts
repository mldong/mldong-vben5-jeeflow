import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiSelectTable.label'),
  value: 'ApiSelectTable',
  type: 'form',
  icon: 'ant-design:search-outlined',
  props: [
    {
      fieldName: 'ext.ApiSelectTable_api',
      label: $t('dev.fieldType.ApiSelectTable.apiLabel'),
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: '/sys/user/page',
      componentProps: {
        placeholder: $t('dev.fieldType.ApiSelectTable.apiPlaceholder'),
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_modalType',
      label: $t('dev.fieldType.ApiSelectTable.modalTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: $t('dev.fieldType.ApiSelectTable.optionModal'),
            value: 'modal',
          },
          {
            label: $t('dev.fieldType.ApiSelectTable.optionDrawer'),
            value: 'drawer',
          },
        ],
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_width',
      label: $t('dev.fieldType.ApiSelectTable.widthLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('dev.fieldType.ApiSelectTable.widthPlaceholder'),
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_columns',
      label: $t('dev.fieldType.ApiSelectTable.columnsLabel'),
      component: 'LabelValueEditor',
      help: $t('dev.fieldType.ApiSelectTable.columnsHelp'),
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: [
        {
          label: $t('dev.fieldType.ApiSelectTable.demoRealName'),
          value: 'realName',
        },
        {
          label: $t('dev.fieldType.ApiSelectTable.demoMobilePhone'),
          value: 'mobilePhone',
        },
      ],
    },
    {
      fieldName: 'ext.ApiSelectTable_searchKeys',
      label: $t('dev.fieldType.ApiSelectTable.searchKeysLabel'),
      component: 'LabelValueEditor',
      help: $t('dev.fieldType.ApiSelectTable.searchKeysHelp'),
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: [
        {
          label: $t('dev.fieldType.ApiSelectTable.demoRealName'),
          value: 'realName',
        },
        {
          label: $t('dev.fieldType.ApiSelectTable.demoMobilePhone'),
          value: 'mobilePhone',
        },
      ],
    },
    {
      fieldName: 'ext.ApiSelectTable_labelField',
      label: $t('dev.fieldType.ApiSelectTable.labelFieldLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'realName',
      componentProps: {
        placeholder: $t('dev.fieldType.ApiSelectTable.labelFieldPlaceholder'),
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_valueField',
      label: $t('dev.fieldType.ApiSelectTable.valueFieldLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'id',
      componentProps: {
        placeholder: $t('dev.fieldType.ApiSelectTable.valueFieldPlaceholder'),
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_multiple',
      label: $t('dev.fieldType.ApiSelectTable.multipleLabel'),
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
  ],
};
