import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.Switch.label'),
  value: 'Switch',
  type: 'form',
  icon: 'ant-design:switcher-outlined',
  props: [
    {
      fieldName: 'ext.dataType',
      label: $t('dev.fieldType.Switch.dataTypeLabel'),
      component: 'Select',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: 'boolean',
      componentProps: {
        class: 'w-full',
        options: [
          { label: $t('dev.fieldType.Switch.optionString'), value: 'string' },
          { label: $t('dev.fieldType.Switch.optionNumber'), value: 'number' },
          { label: $t('dev.fieldType.Switch.optionBoolean'), value: 'boolean' },
        ],
      },
    },
    {
      fieldName: 'ext.checkedValue',
      label: $t('dev.fieldType.Switch.checkedValueLabel'),
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Switch.checkedValueLabel'),
        }),
      },
      dependencies: {
        triggerFields: ['component', 'ext'],
        if: (values: any) => {
          return (
            values.component === 'Switch' &&
            values.ext.Switch_dataType !== 'boolean'
          );
        },
      },
    },
    {
      fieldName: 'ext.unCheckedValue',
      label: $t('dev.fieldType.Switch.unCheckedValueLabel'),
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.Switch.unCheckedValueLabel'),
        }),
      },
      dependencies: {
        triggerFields: ['component', 'ext'],
        if: (values: any) => {
          return (
            values.component === 'Switch' &&
            values.ext.Switch_dataType !== 'boolean'
          );
        },
      },
    },
  ],
};
