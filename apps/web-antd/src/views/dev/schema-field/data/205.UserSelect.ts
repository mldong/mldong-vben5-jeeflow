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
        class: 'w-full',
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
    {
      fieldName: 'ext.scope',
      label: '用户范围',
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'all',
      componentProps: {
        class: 'w-full',
        options: [
          { label: '全部', value: 'all' },
          { label: '当前部门', value: 'current' },
          { label: '当前及上级部门', value: 'currentAndParent' },
        ],
      },
    },
    {
      fieldName: 'ext.api',
      label: '自定义接口',
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: undefined,
      help: '自定义用户列表接口，后端按 sysUserPage 规范返回',
    },
    {
      fieldName: 'ext.params',
      label: '请求参数',
      component: 'RequestParams',
    },
    {
      fieldName: 'ext.requestMethod',
      label: '请求方法',
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'post',
      componentProps: {
        class: 'w-full',
        options: [
          { label: 'GET', value: 'get' },
          { label: 'POST', value: 'post' },
        ],
      },
    },
  ],
};
