import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.UserSelect.label'),
  value: 'UserSelect',
  type: 'form',
  props: [
    {
      fieldName: 'ext.openType',
      label: $t('dev.fieldType.UserSelect.openTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'drawer',
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: $t('dev.fieldType.UserSelect.optionDrawer'),
            value: 'drawer',
          },
          { label: $t('dev.fieldType.UserSelect.optionModal'), value: 'modal' },
        ],
      },
    },
    {
      fieldName: 'ext.width',
      label: $t('dev.fieldType.UserSelect.widthLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: '600px',
      help: $t('dev.fieldType.UserSelect.widthHelp'),
    },
    {
      fieldName: 'ext.multiple',
      label: $t('dev.fieldType.UserSelect.multipleLabel'),
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: false,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.UserSelect.valueFieldLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'id',
      help: $t('dev.fieldType.UserSelect.valueFieldHelp'),
    },
    {
      fieldName: 'ext.valueMode',
      label: $t('dev.fieldType.UserSelect.valueModeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'id',
      componentProps: {
        class: 'w-full',
        options: [
          { label: $t('dev.fieldType.UserSelect.optionId'), value: 'id' },
          { label: $t('dev.fieldType.UserSelect.optionField'), value: 'field' },
        ],
      },
      help: $t('dev.fieldType.UserSelect.valueModeHelp'),
    },
    {
      fieldName: 'ext.scope',
      label: $t('dev.fieldType.UserSelect.scopeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'ALL',
      componentProps: {
        class: 'w-full',
        options: [
          { label: $t('dev.fieldType.UserSelect.optionAll'), value: 'ALL' },
          {
            label: $t('dev.fieldType.UserSelect.optionCurrent'),
            value: 'CURRENT_DEPT',
          },
          {
            label: $t('dev.fieldType.UserSelect.optionCurrentAndChildren'),
            value: 'CURRENT_DEPT_AND_CHILDREN',
          },
          {
            label: $t('dev.fieldType.UserSelect.optionSpecifiedDept'),
            value: 'SPECIFIED_DEPT',
          },
          {
            label: $t('dev.fieldType.UserSelect.optionSpecifiedUser'),
            value: 'SPECIFIED_USER',
          },
        ],
      },
    },
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.UserSelect.apiLabel'),
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: undefined,
      help: $t('dev.fieldType.UserSelect.apiHelp'),
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.UserSelect.paramsLabel'),
      component: 'RequestParams',
    },
    {
      fieldName: 'ext.requestMethod',
      label: $t('dev.fieldType.UserSelect.requestMethodLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'post',
      componentProps: {
        class: 'w-full',
        options: [
          { label: 'GET', value: 'get' },
          { label: 'POST', value: 'post' },
        ],
      },
    },
  ],
};
