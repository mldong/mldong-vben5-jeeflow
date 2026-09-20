import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.Input.label'),
  value: 'Input',
  type: 'form',
  icon: 'ant-design:edit-outlined',
  props: [
    {
      fieldName: 'ext.type',
      label: $t('dev.fieldType.Input.typeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.fieldType.Input.typeLabel'),
        }),
        options: [
          {
            label: $t('dev.fieldType.Input.optionText'),
            value: 'text',
          },
          {
            label: $t('dev.fieldType.Input.optionNumber'),
            value: 'number',
          },
          {
            label: $t('dev.fieldType.Input.optionPassword'),
            value: 'password',
          },
          {
            label: $t('dev.fieldType.Input.optionHidden'),
            value: 'hidden',
          },
          {
            label: $t('dev.fieldType.Input.optionColor'),
            value: 'color',
          },
        ],
      },
    },
    {
      fieldName: 'ext.maxlength',
      label: $t('dev.fieldType.Input.maxlengthLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Input.maxlengthLabel'),
        }),
        min: 1,
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.prefix',
      label: $t('dev.fieldType.Input.prefixLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Input.prefixLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.suffix',
      label: $t('dev.fieldType.Input.suffixLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Input.suffixLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.addonBefore',
      label: $t('dev.fieldType.Input.addonBeforeLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Input.addonBeforeLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.addonAfter',
      label: $t('dev.fieldType.Input.addonAfterLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Input.addonAfterLabel'),
        }),
      },
    },
  ],
};
