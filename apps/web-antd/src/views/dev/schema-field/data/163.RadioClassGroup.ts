export default {
  label: '分组单选组',
  value: 'RadioClassGroup',
  type: 'form',
  icon: 'ant-design:unordered-list-outlined',
  props: [
    {
      fieldName: 'ext.options',
      label: '选项配置',
      component: 'MSelectOptions',
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'ext.RadioClassGroup_groupColumns',
      label: '分组列数',
      component: 'InputNumber',
      defaultValue: 5,
      componentProps: {
        min: 1,
        max: 5,
        placeholder: '每个分组内的选项列数(1-5)',
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_groupKey',
      label: '分组字段',
      component: 'Input',
      defaultValue: 'appCodeName',
      componentProps: {
        placeholder: '按哪个字段分组，默认 appCodeName',
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_sortKey',
      label: '排序字段',
      component: 'Input',
      defaultValue: 'sort',
      componentProps: {
        placeholder: '按哪个字段排序，默认 sort',
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.RadioClassGroup_ungroupedName',
      label: '未分组名称',
      component: 'Input',
      defaultValue: '默认分组',
      componentProps: {
        placeholder: '未分组选项的显示名称',
        allowClear: true,
      },
    },
  ],
};
