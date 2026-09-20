import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiRadioClassGroup.label'),
  value: 'ApiRadioClassGroup',
  type: 'form',
  icon: 'ant-design:border-outer-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiRadioClassGroup.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.resultField',
      label: $t('dev.fieldType.ApiRadioClassGroup.resultFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiRadioClassGroup.resultFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.labelField',
      label: $t('dev.fieldType.ApiRadioClassGroup.labelFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiRadioClassGroup.labelFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.ApiRadioClassGroup.valueFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiRadioClassGroup.valueFieldHelp'),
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
            return $t('dev.fieldType.ApiRadioClassGroup.immediateText');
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
            return $t('dev.fieldType.ApiRadioClassGroup.numberToStringText');
          },
        };
      },
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiRadioClassGroup.paramsLabel'),
      component: 'RequestParams',
    },
  ],
};
