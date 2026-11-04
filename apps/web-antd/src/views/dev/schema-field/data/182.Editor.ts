import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.Editor.label'),
  value: 'Editor',
  type: 'form',
  icon: 'ant-design:highlight-outlined',
  props: [
    {
      fieldName: 'ext.Editor_height',
      label: $t('dev.fieldType.Editor.heightLabel'),
      component: 'Input',
      componentProps: {
        placeholder: $t('dev.fieldType.Editor.heightPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.Editor_width',
      label: $t('dev.fieldType.Editor.widthLabel'),
      component: 'Input',
      componentProps: {
        placeholder: $t('dev.fieldType.Editor.widthPlaceholder'),
        allowClear: true,
      },
    },
  ],
};
