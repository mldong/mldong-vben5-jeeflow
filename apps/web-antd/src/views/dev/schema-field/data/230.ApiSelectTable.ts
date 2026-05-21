export default {
  label: '表格选择器',
  value: 'ApiSelectTable',
  type: 'form',
  icon: 'ant-design:search-outlined',
  props: [
    {
      fieldName: 'ext.ApiSelectTable_api',
      label: '数据接口',
      component: 'Input',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: '/sys/user/page',
      componentProps: {
        placeholder: '请输入接口路径，如 /biz/product/page',
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_modalType',
      label: '弹窗类型',
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        class: 'w-full',
        options: [
          { label: 'Modal（弹窗）', value: 'modal' },
          { label: 'Drawer（抽屉）', value: 'drawer' },
        ],
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_width',
      label: '弹窗宽度',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '默认 800',
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_columns',
      label: '表格列定义',
      component: 'LabelValueEditor',
      help: '可选，不填则自动按数据字段展示。显示标签=列标题，选项值=字段名',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: [
        { label: '姓名', value: 'realName' },
        { label: '手机号', value: 'mobilePhone' },
      ],
    },
    {
      fieldName: 'ext.ApiSelectTable_searchKeys',
      label: '搜索字段配置',
      component: 'LabelValueEditor',
      help: '可选。显示标签=搜索框提示文字，选项值=传给接口 searchKeys 的字段名（逗号拼接）',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      defaultValue: [
        { label: '姓名', value: 'realName' },
        { label: '手机号', value: 'mobilePhone' },
      ],
    },
    {
      fieldName: 'ext.ApiSelectTable_labelField',
      label: '显示字段',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'realName',
      componentProps: {
        placeholder: '默认 name',
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_valueField',
      label: '值字段',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'id',
      componentProps: {
        placeholder: '默认 id',
      },
    },
    {
      fieldName: 'ext.ApiSelectTable_multiple',
      label: '多选',
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
  ],
};
