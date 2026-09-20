import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.AiEditor.label'),
  value: 'AiEditor',
  type: 'form',
  icon: 'ant-design:highlight-outlined',
  props: [
    {
      fieldName: 'ext.AiEditor_height',
      label: $t('dev.fieldType.AiEditor.heightLabel'),
      component: 'Input',
      componentProps: {
        placeholder: $t('dev.fieldType.AiEditor.heightPlaceholder'),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.AiEditor_width',
      label: $t('dev.fieldType.AiEditor.widthLabel'),
      component: 'Input',
      componentProps: {
        placeholder: $t('dev.fieldType.AiEditor.widthPlaceholder'),
        allowClear: true,
      },
    },
  ],
};
