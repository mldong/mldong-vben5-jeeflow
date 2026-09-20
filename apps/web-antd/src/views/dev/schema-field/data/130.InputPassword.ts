import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.InputPassword.label'),
  value: 'InputPassword',
  type: 'form',
  icon: 'ant-design:lock-outlined',
  props: [
    {
      fieldName: 'ext.visibilityToggle',
      label: $t('dev.fieldType.InputPassword.visibilityToggleLabel'),
      defaultValue: true,
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {},
    },
    {
      fieldName: 'ext.maxlength',
      label: $t('dev.fieldType.InputPassword.maxlengthLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputPassword.maxlengthLabel'),
        }),
        min: 1,
      },
    },
    {
      fieldName: 'ext.prefix',
      label: $t('dev.fieldType.InputPassword.prefixLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputPassword.prefixLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.suffix',
      label: $t('dev.fieldType.InputPassword.suffixLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputPassword.suffixLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.addonBefore',
      label: $t('dev.fieldType.InputPassword.addonBeforeLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputPassword.addonBeforeLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.addonAfter',
      label: $t('dev.fieldType.InputPassword.addonAfterLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.InputPassword.addonAfterLabel'),
        }),
      },
    },
  ],
};
