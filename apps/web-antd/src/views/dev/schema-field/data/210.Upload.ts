import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.Upload.label'),
  value: 'Upload',
  type: 'form',
  icon: 'ant-design:upload-outlined',
  props: [
    {
      fieldName: 'ext.action',
      label: $t('dev.fieldType.Upload.actionLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.maxSize',
      label: $t('dev.fieldType.Upload.maxSizeLabel'),
      component: 'InputNumber',
      defaultValue: 2,
      componentProps: {
        class: 'w-full',
        step: 10,
        min: 0,
      },
      renderComponentContent() {
        return {
          addonAfter: () => {
            return 'MB';
          },
        };
      },
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.maxNumber',
      label: $t('dev.fieldType.Upload.maxNumberLabel'),
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.multiple',
      component: 'Switch',
      componentProps: {},
      defaultValue: false,
      label: $t('dev.fieldType.Upload.multipleLabel'),
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.listType',
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: 'picture',
            value: 'picture',
          },
          {
            label: 'picture-card',
            value: 'picture-card',
          },
          {
            label: 'text',
            value: 'text',
          },
        ],
      },
      defaultValue: 'text',
      label: $t('dev.fieldType.Upload.listTypeLabel'),
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
  ],
};
