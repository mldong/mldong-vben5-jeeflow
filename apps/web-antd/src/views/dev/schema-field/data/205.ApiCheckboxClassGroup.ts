import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiCheckboxClassGroup.label'),
  value: 'ApiCheckboxClassGroup',
  type: 'form',
  icon: 'ant-design:container-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiCheckboxClassGroup.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.resultField',
      label: $t('dev.fieldType.ApiCheckboxClassGroup.resultFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCheckboxClassGroup.resultFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.labelField',
      label: $t('dev.fieldType.ApiCheckboxClassGroup.labelFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCheckboxClassGroup.labelFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.ApiCheckboxClassGroup.valueFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCheckboxClassGroup.valueFieldHelp'),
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
            return $t('dev.fieldType.ApiCheckboxClassGroup.immediateText');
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
            return $t('dev.fieldType.ApiCheckboxClassGroup.numberToStringText');
          },
        };
      },
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiCheckboxClassGroup.paramsLabel'),
      component: 'RequestParams',
    },
  ],
};
