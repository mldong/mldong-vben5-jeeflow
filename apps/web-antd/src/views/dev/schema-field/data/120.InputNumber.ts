export default {
  label: '数值输入框',
  value: 'InputNumber',
  type: 'form',
  icon: 'ant-design:number-outlined',
  props: [
    {
      fieldName: 'ext.max',
      label: '最大值',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入最大值',
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.min',
      label: '最小值',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入最小值',
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.step',
      label: '步数',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入步数',
        class: 'w-full',
      },
    },
    {
      fieldName: 'ext.precision',
      label: '数值精度',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: '请输入数值精度',
        class: 'w-full',
      },
    },
  ],
};
