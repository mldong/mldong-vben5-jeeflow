import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiRadioGroup.label'),
  value: 'ApiRadioGroup',
  type: 'form',
  icon: 'ant-design:border-horizontal-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiRadioGroup.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.resultField',
      label: $t('dev.fieldType.ApiRadioGroup.resultFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiRadioGroup.resultFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.labelField',
      label: $t('dev.fieldType.ApiRadioGroup.labelFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiRadioGroup.labelFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.ApiRadioGroup.valueFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiRadioGroup.valueFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.immediate',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiRadioGroup.immediateText');
          },
        };
      },
      defaultValue: true,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.numberToString',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiRadioGroup.numberToStringText');
          },
        };
      },
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiRadioGroup.paramsLabel'),
      component: 'RequestParams',
    },
  ],
};
