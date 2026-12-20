import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.DatePicker.label'),
  value: 'DatePicker',
  type: 'form',
  icon: 'ant-design:calendar-outlined',
  props: [
    {
      fieldName: 'ext.mode',
      label: $t('dev.fieldType.DatePicker.modeLabel'),
      component: 'Select',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: 'time',
            value: 'time',
          },
          {
            label: 'date',
            value: 'date',
          },
          {
            label: 'month',
            value: 'month',
          },
          {
            label: 'year',
            value: 'year',
          },
          {
            label: 'decade',
            value: 'decade',
          },
        ],
      },
    },
    {
      fieldName: 'ext.format',
      initialValue: 'YYYY-MM-DD HH:mm:ss',
      label: $t('dev.fieldType.DatePicker.formatLabel'),
      component: 'Input',
      help: $t('dev.fieldType.DatePicker.formatHelp'),
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.DatePicker.formatLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.valueFormat',
      initialValue: 'YYYY-MM-DD HH:mm:ss',
      label: $t('dev.fieldType.DatePicker.valueFormatLabel'),
      component: 'Input',
      help: $t('dev.fieldType.DatePicker.valueFormatHelp'),
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        placeholder: $t('dev.fieldType.DatePicker.valueFormatPlaceholder'),
      },
    },
  ],
};
