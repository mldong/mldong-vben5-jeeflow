import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.Select.label'),
  value: 'Select',
  type: 'form',
  icon: 'ant-design:down-circle-outlined',
  props: [
    {
      fieldName: 'ext.dataType',
      label: $t('dev.fieldType.Select.dataTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: 'boolean',
      componentProps: {
        class: 'w-full',
        options: [
          { label: $t('dev.fieldType.Select.optionString'), value: 'string' },
          { label: $t('dev.fieldType.Select.optionNumber'), value: 'number' },
          { label: $t('dev.fieldType.Select.optionBoolean'), value: 'boolean' },
        ],
      },
    },
    {
      fieldName: 'ext.options',
      label: $t('dev.fieldType.Select.optionsLabel'),
      component: 'MSelectOptions',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
  ],
};
