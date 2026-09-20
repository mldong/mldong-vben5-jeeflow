import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.IconPicker.label'),
  value: 'IconPicker',
  type: 'form',
  icon: 'ant-design:picture-outlined',
  props: [
    {
      fieldName: 'ext.copy',
      label: $t('dev.fieldType.IconPicker.copyLabel'),
      defaultValue: false,
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {},
    },
  ],
};
