export default {
  label: '用户选择',
  value: 'UserSelect',
  type: 'form',
  props: [
    {
      fieldName: 'ext.openType',
      label: '打开方式',
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'drawer',
      componentProps: {
        options: [
          { label: '抽屉', value: 'drawer' },
          { label: '弹窗', value: 'modal' },
        ],
      },
    },
    {
      fieldName: 'ext.width',
      label: '宽度',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: '600px',
      help: '如：500px、50%',
    },
    {
      fieldName: 'ext.multiple',
      label: '是否多选',
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: false,
    },
  ],
};
