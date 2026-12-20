import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.RangePicker.label'),
  value: 'RangePicker',
  type: 'form',
  icon: 'ant-design:field-time-outlined',
  props: [
    {
      fieldName: 'ext.format',
      initialValue: 'YYYY-MM-DD HH:mm:ss',
      label: $t('dev.fieldType.RangePicker.formatLabel'),
      component: 'Input',
      help: $t('dev.fieldType.RangePicker.formatHelp'),
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.RangePicker.formatLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.valueFormat',
      initialValue: 'YYYY-MM-DD HH:mm:ss',
      label: $t('dev.fieldType.RangePicker.valueFormatLabel'),
      component: 'Input',
      help: $t('dev.fieldType.RangePicker.valueFormatHelp'),
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('dev.fieldType.RangePicker.valueFormatPlaceholder'),
      },
    },
  ],
};
