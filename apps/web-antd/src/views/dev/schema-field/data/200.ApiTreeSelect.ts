import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiTreeSelect.label'),
  value: 'ApiTreeSelect',
  type: 'form',
  icon: 'ant-design:partition-outlined',
  props: [
    {
      fieldName: 'ext.api',
      label: $t('dev.fieldType.ApiTreeSelect.apiLabel'),
      labelWidth: 110,
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.viewLabelKey',
      label: $t('dev.fieldType.ApiTreeSelect.viewLabelKeyLabel'),
      help: $t('dev.fieldType.ApiTreeSelect.viewLabelKeyHelp'),
      labelWidth: 110,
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
            return $t('dev.fieldType.ApiTreeSelect.immediateText');
          },
        };
      },
      defaultValue: true,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.multiple',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => $t('dev.fieldType.ApiTreeSelect.multipleText'),
        };
      },
      defaultValue: false,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.treeCheckable',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => $t('dev.fieldType.ApiTreeSelect.treeCheckableText'),
        };
      },
      defaultValue: false,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.checkStrictly',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => $t('dev.fieldType.ApiTreeSelect.checkStrictlyText'),
        };
      },
      defaultValue: false,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.stringValue',
      labelWidth: 110,
      hideLabel: true,
      component: 'Checkbox',
      renderComponentContent() {
        return {
          default: () => $t('dev.fieldType.ApiTreeSelect.stringValueText'),
        };
      },
      defaultValue: false,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    // {
    //   fieldName: 'ext.replaceFields',
    //   labelWidth: '110px',
    //   label: 'replaceFields',
    //   help: '替换 treeNode 中 title,value,key,children 字段为 treeData 中对应的字段',
    //   component: 'TreeSelectReplaceFields',
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    // },
    {
      fieldName: 'ext.params',
      label: $t('dev.fieldType.ApiTreeSelect.paramsLabel'),
      component: 'RequestParams',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
  ],
};
