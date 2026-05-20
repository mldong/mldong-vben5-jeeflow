export default {
  label: 'AI编辑器',
  value: 'AiEditor',
  type: 'form',
  icon: 'ant-design:highlight-outlined',
  props: [
    {
      fieldName: 'ext.AiEditor_height',
      label: '编辑器高度',
      component: 'Input',
      componentProps: {
        placeholder: '请输入编辑器高度，如 500px',
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.AiEditor_width',
      label: '编辑器宽度',
      component: 'Input',
      componentProps: {
        placeholder: '请输入编辑器宽度，如 100%',
        allowClear: true,
      },
    },
  ],
};
