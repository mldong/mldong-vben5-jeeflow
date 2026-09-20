import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiCheckboxGroup.label'),
  value: 'ApiCheckboxGroup',
  type: 'form',
  icon: 'ant-design:check-square-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiCheckboxGroup.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.resultField',
      label: $t('dev.fieldType.ApiCheckboxGroup.resultFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCheckboxGroup.resultFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.labelField',
      label: $t('dev.fieldType.ApiCheckboxGroup.labelFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCheckboxGroup.labelFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.ApiCheckboxGroup.valueFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCheckboxGroup.valueFieldHelp'),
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
            return $t('dev.fieldType.ApiCheckboxGroup.immediateText');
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
            return $t('dev.fieldType.ApiCheckboxGroup.numberToStringText');
          },
        };
      },
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiCheckboxGroup.paramsLabel'),
      component: 'RequestParams',
    },
  ],
};
