import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.TextArea.label'),
  value: 'Textarea',
  type: 'form',
  icon: 'ant-design:align-left-outlined',
  props: [
    {
      fieldName: 'ext.showCount',
      label: $t('dev.fieldType.TextArea.showCountLabel'),
      defaultValue: true,
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {},
    },
    {
      fieldName: 'ext.autoSize',
      label: $t('dev.fieldType.TextArea.autoSizeLabel'),
      component: 'InputTextAreaAutoSize',
    },
  ],
};
