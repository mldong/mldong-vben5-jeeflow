import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiCascader.label'),
  value: 'ApiCascader',
  type: 'form',
  icon: 'ant-design:cluster-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiCascader.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.resultField',
      label: $t('dev.fieldType.ApiCascader.resultFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCascader.resultFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.labelField',
      label: $t('dev.fieldType.ApiCascader.labelFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCascader.labelFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.valueField',
      label: $t('dev.fieldType.ApiCascader.valueFieldLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCascader.valueFieldHelp'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.asyncFetchParamKey',
      label: $t('dev.fieldType.ApiCascader.asyncFetchParamKeyLabel'),
      labelWidth: 110,
      help: $t('dev.fieldType.ApiCascader.asyncFetchParamKeyHelp'),
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.immediate',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiCascader.immediateText');
          },
        };
      },
      defaultValue: true,
      formItemClass: 'col-span-5',
      detailSpan: 5,
    },
    {
      fieldName: 'ext.isLoadData',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiCascader.isLoadDataText');
          },
        };
      },
      defaultValue: true,
      formItemClass: 'col-span-2',
      detailSpan: 2,
    },
    {
      fieldName: 'ext.numberToString',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiCascader.numberToStringText');
          },
        };
      },
      formItemClass: 'col-span-3',
      detailSpan: 3,
    },
    {
      fieldName: 'ext.showSearch',
      labelWidth: 110,
      component: 'Checkbox',
      hideLabel: true,
      renderComponentContent() {
        return {
          default: () => {
            return $t('dev.fieldType.ApiCascader.showSearchText');
          },
        };
      },
      defaultValue: true,
      formItemClass: 'col-span-2',
      detailSpan: 2,
    },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiCascader.paramsLabel'),
      component: 'RequestParams',
    },
  ],
};
