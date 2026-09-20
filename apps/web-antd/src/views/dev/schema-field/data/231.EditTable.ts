import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.EditTable.label'),
  value: 'EditTable',
  type: 'form',
  icon: 'ant-design:table-outlined',
  props: [
    {
      fieldName: 'ext.EditTable_columns',
      label: $t('dev.fieldType.EditTable.columnsLabel'),
      component: 'Textarea',
      help: $t('dev.fieldType.EditTable.columnsHelp'),
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        placeholder: $t('dev.fieldType.EditTable.columnsPlaceholder'),
        rows: 4,
      },
    },
    {
      fieldName: 'ext.EditTable_minRows',
      label: $t('dev.fieldType.EditTable.minRowsLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        min: 0,
        placeholder: $t('dev.fieldType.EditTable.minRowsPlaceholder'),
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.EditTable_maxRows',
      label: $t('dev.fieldType.EditTable.maxRowsLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        min: 0,
        placeholder: $t('dev.fieldType.EditTable.maxRowsPlaceholder'),
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.EditTable_showIndex',
      label: $t('dev.fieldType.EditTable.showIndexLabel'),
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.EditTable_addText',
      label: $t('dev.fieldType.EditTable.addTextLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('dev.fieldType.EditTable.addTextPlaceholder'),
      },
    },
  ],
};
