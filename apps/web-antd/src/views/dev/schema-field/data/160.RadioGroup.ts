import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.RadioGroup.label'),
  value: 'RadioGroup',
  type: 'form',
  icon: 'ant-design:appstore-outlined',
  props: [
    {
      fieldName: 'ext.dataType',
      label: $t('dev.fieldType.RadioGroup.dataTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: 'boolean',
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: $t('dev.fieldType.RadioGroup.optionString'),
            value: 'string',
          },
          {
            label: $t('dev.fieldType.RadioGroup.optionNumber'),
            value: 'number',
          },
          {
            label: $t('dev.fieldType.RadioGroup.optionBoolean'),
            value: 'boolean',
          },
        ],
      },
    },
    {
      fieldName: 'ext.options',
      label: $t('dev.fieldType.RadioGroup.optionsLabel'),
      component: 'MSelectOptions',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
  ],
};
