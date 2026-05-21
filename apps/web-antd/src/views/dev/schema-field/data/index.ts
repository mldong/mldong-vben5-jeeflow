const modules: any = import.meta.glob('./**/*.ts', { eager: true });
export const componentData: any[] = [];
export const formComponentData: any[] = [];

/** 控件分组（key 为组件 value，值为分组名） */
const groupMap: Record<string, string> = {
  Input: '基础输入',
  InputNumber: '基础输入',
  InputPassword: '基础输入',
  Textarea: '基础输入',
  Switch: '基础输入',
  AiEditor: '基础输入',
  Select: '选择器',
  RadioGroup: '选择器',
  CheckboxGroup: '选择器',
  RadioClassGroup: '选择器',
  CheckboxClassGroup: '选择器',
  DatePicker: '日期上传',
  RangePicker: '日期上传',
  Upload: '日期上传',
  Avatar: '日期上传',
  ApiDict: 'API数据',
  ApiCascader: 'API数据',
  ApiSelect: 'API数据',
  ApiTreeSelect: 'API数据',
  ApiRadioGroup: 'API数据',
  ApiCheckboxGroup: 'API数据',
  ApiRadioClassGroup: 'API数据',
  ApiCheckboxClassGroup: 'API数据',
  ApiSelectTable: 'API数据',
  Divider: '布局',
  IconPicker: '布局',
  KeyValueEditor: '布局',
  LabelValueEditor: '布局',
  EditTable: '布局',
};

/** 按分组整理后的控件列表，供 form-designer 左侧面板渲染 */
export const formComponentGroups: { items: any[]; label: string }[] = [];

/** 按分组整理后的 Select options，供 schema-field 组件类型下拉使用 */
export const formComponentSelectOptions: { label: string; options: any[] }[] =
  [];

export const componentPropsData: any[] = [
  {
    fieldName: 'componentConfig',
    label: '组件配置',
    component: 'Divider',
    formItemClass: 'col-span-12',
    componentProps: {},
    hideLabel: true,
    renderComponentContent: () => {
      return {
        default: () => {
          return '组件配置';
        },
      };
    },
    dependencies: {
      triggerFields: ['component'],
      show: (values: any) => {
        return componentData.some((item) =>
          item?.props?.some((itemm: any) => itemm?.dependencies?.show(values)),
        );
      },
    },
  },
];
Object.keys(modules).forEach((key) => {
  if (!key.endsWith('index.ts')) {
    const mod = modules[key].default || {};
    const modList = Array.isArray(mod) ? [...mod] : [mod];
    componentData.push(...modList);
    modList.forEach((item: any) => {
      if (item.type !== 'display') {
        formComponentData.push(item);
      }
    });
    modList.forEach((item) => {
      const props = item.props || [];
      props.forEach((itemm: any) => {
        // 子项追加show控制是否显示（用show而非if，避免DOM移除触发vee-validate重注册死循环）
        itemm.dependencies = {
          triggerFields: ['component'],
          show: (values: any) => {
            return values.component === item.value;
          },
          ...itemm.dependencies,
        };
        // 子项key增加组件名称前辍，例：ext.Input_type
        if (!itemm.fieldName.startsWith(`ext.${item.value}_`)) {
          itemm.fieldName = itemm.fieldName.replace(
            'ext.',
            `ext.${item.value}_`,
          );
        }
      });
      componentPropsData.push(...props);
    });
  }
});

// 按分组整理 formComponentData
const groupOrder = ['基础输入', 'API数据', '日期上传', '选择器', '布局'];
const grouped: Record<string, any[]> = {};
formComponentData.forEach((item: any) => {
  const group = groupMap[item.value] || '基础输入';
  (grouped[group] ||= []).push(item);
});
groupOrder.forEach((label) => {
  if (grouped[label]) {
    formComponentGroups.push({ items: grouped[label], label });
    formComponentSelectOptions.push({
      label,
      options: grouped[label].map((item: any) => ({
        label: `${item.label} | ${item.value}`,
        value: item.value,
      })),
    });
  }
});
