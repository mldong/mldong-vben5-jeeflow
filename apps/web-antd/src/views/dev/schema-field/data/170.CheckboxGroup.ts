import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.CheckboxGroup.label'),
  value: 'CheckboxGroup',
  type: 'form',
  icon: 'ant-design:check-square-outlined',
  props: [
    {
      fieldName: 'ext.dataType',
      label: $t('dev.fieldType.CheckboxGroup.dataTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: 'boolean',
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: $t('dev.fieldType.CheckboxGroup.optionString'),
            value: 'string',
          },
          {
            label: $t('dev.fieldType.CheckboxGroup.optionNumber'),
            value: 'number',
          },
          {
            label: $t('dev.fieldType.CheckboxGroup.optionBoolean'),
            value: 'boolean',
          },
        ],
      },
    },
    {
      fieldName: 'ext.options',
      label: $t('dev.fieldType.CheckboxGroup.optionsLabel'),
      component: 'MSelectOptions',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
  ],
};
