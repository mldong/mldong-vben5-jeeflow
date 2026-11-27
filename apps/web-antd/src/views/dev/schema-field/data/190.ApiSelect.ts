import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiSelect.label'),
  value: 'ApiSelect',
  type: 'form',
  icon: 'ant-design:api-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiSelect.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.resultField',
      label: $t('dev.fieldType.ApiSelect.resultFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiSelect.resultFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.labelField',
      label: $t('dev.fieldType.ApiSelect.labelFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiSelect.labelFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.ApiSelect.valueFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiSelect.valueFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.mode',
      label: $t('dev.fieldType.ApiSelect.modeLabel'),
      component: 'Select',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: 'multiple',
            value: 'multiple',
          },
          {
            label: 'tags',
            value: 'tags',
          },
          {
            label: 'combobox',
            value: 'combobox',
          },
        ],
      },
    },
    {
      fieldName: 'ext.immediate',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiSelect.immediateText');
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
            return $t('dev.fieldType.ApiSelect.numberToStringText');
          },
        };
      },
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.stringValue',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiSelect.stringValueText');
          },
        };
      },
      defaultValue: false,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiSelect.paramsLabel'),
      component: 'RequestParams',
    },
  ],
};
