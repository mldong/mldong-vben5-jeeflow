export default {
  label: '编辑表格',
  value: 'EditTable',
  type: 'form',
  icon: 'ant-design:table-outlined',
  props: [
    {
      fieldName: 'ext.EditTable_columns',
      label: '表格列定义',
      component: 'Textarea',
      help: 'JSON 数组，每列含 title/field/component/componentProps/width/required',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {
        placeholder:
          '示例: [{"title":"商品","field":"productId","component":"ApiSelect","componentProps":{"api":"/biz/product/list"}}]',
        rows: 4,
      },
    },
    {
      fieldName: 'ext.EditTable_minRows',
      label: '最少行数',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        min: 0,
        placeholder: '默认 0',
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.EditTable_maxRows',
      label: '最多行数',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        min: 0,
        placeholder: '默认 20',
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.EditTable_showIndex',
      label: '显示行号',
      component: 'Switch',
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ext.EditTable_addText',
      label: '添加按钮文案',
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '默认 "+ 添加一行"',
      },
    },
  ],
};
