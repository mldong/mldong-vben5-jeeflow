import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.InputNumber.label'),
  value: 'InputNumber',
  type: 'form',
  icon: 'ant-design:number-outlined',
  props: [
    {
      fieldName: 'ext.max',
      label: $t('dev.fieldType.InputNumber.maxValueLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputNumber.maxValueLabel'),
        }),
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.min',
      label: $t('dev.fieldType.InputNumber.minValueLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputNumber.minValueLabel'),
        }),
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.step',
      label: $t('dev.fieldType.InputNumber.stepLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputNumber.stepLabel'),
        }),
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.precision',
      label: $t('dev.fieldType.InputNumber.precisionLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputNumber.precisionLabel'),
        }),
        class: 'w-full',
      },
    },
  ],
};
