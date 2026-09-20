import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.ApiDict.label'),
  value: 'ApiDict',
  type: 'form',
  icon: 'ant-design:database-outlined',
  props: [
    {
      fieldName: 'ext.code',
      label: $t('dev.fieldType.ApiDict.codeLabel'),
      component: 'DictCodeSelect',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'yes_no',
      componentProps: {
        showSearch: true,
      },
    },
    {
      fieldName: 'ext.dataType',
      label: $t('dev.fieldType.ApiDict.dataTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'number',
      componentProps: {
        class: 'w-full',
        options: [
          { label: $t('dev.fieldType.ApiDict.optionString'), value: 'string' },
          { label: $t('dev.fieldType.ApiDict.optionNumber'), value: 'number' },
        ],
      },
    },
    {
      fieldName: 'ext.renderType',
      label: $t('dev.fieldType.ApiDict.renderTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        class: 'w-full',
        options: [
          { label: $t('dev.fieldType.ApiDict.optionSelect'), value: 'Select' },
          {
            label: $t('dev.fieldType.ApiDict.optionRadioGroup'),
            value: 'RadioGroup',
          },
        ],
      },
    },
    {
      fieldName: 'ext.isBtn',
      label: $t('dev.fieldType.ApiDict.isBtnLabel'),
      defaultValue: true,
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {},
      dependencies: {
        triggerFields: ['component', 'ext'],
        if: (values: any) => {
          return (
            values.component === 'ApiDict' &&
            values.ext.ApiDict_renderType === 'RadioGroup'
          );
        },
      },
    },
  ],
};
