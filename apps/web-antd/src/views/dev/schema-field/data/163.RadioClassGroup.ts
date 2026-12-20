import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.RadioClassGroup.label'),
  value: 'RadioClassGroup',
  type: 'form',
  icon: 'ant-design:unordered-list-outlined',
  props: [
    {
      fieldName: 'ext.options',
      label: $t('dev.fieldType.RadioClassGroup.optionsLabel'),
      component: 'MSelectOptions',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      // 选项编辑器多出分组/排序列，键名跟随下方「分组字段 / 排序字段」配置
      dependencies: {
        triggerFields: [
          'ext.RadioClassGroup_groupKey',
          'ext.RadioClassGroup_sortKey',
        ],
        componentProps: (values: any) => ({
          groupKey: values.ext?.RadioClassGroup_groupKey || 'appCodeName',
          sortKey: values.ext?.RadioClassGroup_sortKey || 'sort',
        }),
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_groupColumns',
      label: $t('dev.fieldType.RadioClassGroup.groupColumnsLabel'),
      component: 'InputNumber',
      defaultValue: 5,
      componentProps: {
        min: 1,
        max: 5,
        placeholder: $t(
          'dev.fieldType.RadioClassGroup.groupColumnsPlaceholder',
        ),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_groupKey',
      label: $t('dev.fieldType.RadioClassGroup.groupKeyLabel'),
      component: 'Input',
      defaultValue: 'appCodeName',
      componentProps: {
        placeholder: $t('dev.fieldType.RadioClassGroup.groupKeyPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_sortKey',
      label: $t('dev.fieldType.RadioClassGroup.sortKeyLabel'),
      component: 'Input',
      defaultValue: 'sort',
      componentProps: {
        placeholder: $t('dev.fieldType.RadioClassGroup.sortKeyPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_ungroupedName',
      label: $t('dev.fieldType.RadioClassGroup.ungroupedNameLabel'),
      component: 'Input',
      defaultValue: '默认分组',
      componentProps: {
        placeholder: $t(
          'dev.fieldType.RadioClassGroup.ungroupedNamePlaceholder',
        ),
        allowClear: true,
      },
    },
  ],
};
