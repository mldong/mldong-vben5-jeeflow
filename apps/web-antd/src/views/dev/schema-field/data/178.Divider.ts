import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.Divider.label'),
  value: 'Divider',
  type: 'form',
  icon: 'ant-design:column-width-outlined',
  props: [
    {
      fieldName: 'ext.dashed',
      label: $t('dev.fieldType.Divider.dashedLabel'),
      component: 'RadioGroup',
      defaultValue: false,
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        options: [
          {
            label: $t('dev.fieldType.Divider.yes'),
            value: true,
          },
          {
            label: $t('dev.fieldType.Divider.no'),
            value: false,
          },
        ],
      },
    },
    {
      fieldName: 'ext.plain',
      label: $t('dev.fieldType.Divider.plainLabel'),
      component: 'RadioGroup',
      defaultValue: false,
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        options: [
          {
            label: $t('dev.fieldType.Divider.yes'),
            value: true,
          },
          {
            label: $t('dev.fieldType.Divider.no'),
            value: false,
          },
        ],
      },
    },
    {
      fieldName: 'ext.orientation',
      label: $t('dev.fieldType.Divider.orientationLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        options: [
          {
            label: 'center',
            value: 'center',
          },
          {
            label: 'left',
            value: 'left',
          },
          {
            label: 'right',
            value: 'right',
          },
        ],
      },
    },
    {
      fieldName: 'ext.type',
      label: $t('dev.fieldType.Divider.typeLabel'),
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        options: [
          {
            label: $t('dev.fieldType.Divider.optionHorizontal'),
            value: 'horizontal',
          },
          {
            label: $t('dev.fieldType.Divider.optionVertical'),
            value: 'vertical',
          },
        ],
      },
    },
  ],
};
