export default {
  label: '路由跳转',
  value: 'TableLink',
  type: 'display',
  props: [
    {
      fieldName: 'ext.routeName',
      label: '路由名称',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入路由名称',
      },
    },
    {
      fieldName: 'ext.routePath',
      label: '路由地址',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入路由地址',
      },
    },
    {
      fieldName: 'ext.label',
      label: '显示文本',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入显示文本',
      },
    },
    {
      fieldName: 'ext.queryParams',
      label: '额外传递的query参数',
      component: 'KeyValueEditor',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {},
    },
  ],
};
