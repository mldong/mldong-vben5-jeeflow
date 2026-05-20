export default {
  label: '图标选择器',
  value: 'IconPicker',
  type: 'form',
  icon: 'ant-design:picture-outlined',
  props: [
    {
      fieldName: 'ext.copy',
      label: '允许复制',
      defaultValue: false,
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {},
    },
  ],
};
