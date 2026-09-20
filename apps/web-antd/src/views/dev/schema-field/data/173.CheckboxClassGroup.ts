import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.CheckboxClassGroup.label'),
  value: 'CheckboxClassGroup',
  type: 'form',
  icon: 'ant-design:block-outlined',
  props: [
    {
      fieldName: 'ext.options',
      label: $t('dev.fieldType.CheckboxClassGroup.optionsLabel'),
      component: 'MSelectOptions',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.CheckboxClassGroup_groupColumns',
      label: $t('dev.fieldType.CheckboxClassGroup.groupColumnsLabel'),
      component: 'InputNumber',
      defaultValue: 5,
      componentProps: {
        min: 1,
        max: 5,
        placeholder: $t(
          'dev.fieldType.CheckboxClassGroup.groupColumnsPlaceholder',
        ),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.CheckboxClassGroup_groupKey',
      label: $t('dev.fieldType.CheckboxClassGroup.groupKeyLabel'),
      component: 'Input',
      defaultValue: 'appCodeName',
      componentProps: {
        placeholder: $t('dev.fieldType.CheckboxClassGroup.groupKeyPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.CheckboxClassGroup_sortKey',
      label: $t('dev.fieldType.CheckboxClassGroup.sortKeyLabel'),
      component: 'Input',
      defaultValue: 'sort',
      componentProps: {
        placeholder: $t('dev.fieldType.CheckboxClassGroup.sortKeyPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.CheckboxClassGroup_ungroupedName',
      label: $t('dev.fieldType.CheckboxClassGroup.ungroupedNameLabel'),
      component: 'Input',
      defaultValue: '默认分组',
      componentProps: {
        placeholder: $t(
          'dev.fieldType.CheckboxClassGroup.ungroupedNamePlaceholder',
        ),
        allowClear: true,
      },
    },
  ],
};
