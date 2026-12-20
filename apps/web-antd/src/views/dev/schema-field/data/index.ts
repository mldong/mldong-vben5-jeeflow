import { $t } from '@vben/locales';

const modules: any = import.meta.glob('./**/*.ts', { eager: true });
export const componentData: any[] = [];
export const formComponentData: any[] = [];

/** 组件类型映射（key 为组件 value，value 为 type：'form' | 'display'）*/
export const formComponentTypeMap: Record<string, string> = {};

/** 控件分组（key 为组件 value，值为分组名） */
const groupMap: Record<string, string> = {
  Input: $t('dev.fieldType.registry.basicInput'),
  InputNumber: $t('dev.fieldType.registry.basicInput'),
  InputPassword: $t('dev.fieldType.registry.basicInput'),
  Textarea: $t('dev.fieldType.registry.basicInput'),
  Switch: $t('dev.fieldType.registry.basicInput'),
  Editor: $t('dev.fieldType.registry.basicInput'),
  Select: $t('dev.fieldType.registry.selector'),
  RadioGroup: $t('dev.fieldType.registry.selector'),
  CheckboxGroup: $t('dev.fieldType.registry.selector'),
  RadioClassGroup: $t('dev.fieldType.registry.selector'),
  CheckboxClassGroup: $t('dev.fieldType.registry.selector'),
  DatePicker: $t('dev.fieldType.registry.dateUpload'),
  RangePicker: $t('dev.fieldType.registry.dateUpload'),
  Upload: $t('dev.fieldType.registry.dateUpload'),
  Avatar: $t('dev.fieldType.registry.dateUpload'),
  ApiDict: $t('dev.fieldType.registry.apiData'),
  ApiCascader: $t('dev.fieldType.registry.apiData'),
  ApiSelect: $t('dev.fieldType.registry.apiData'),
  ApiTreeSelect: $t('dev.fieldType.registry.apiData'),
  ApiRadioGroup: $t('dev.fieldType.registry.apiData'),
  ApiCheckboxGroup: $t('dev.fieldType.registry.apiData'),
  ApiRadioClassGroup: $t('dev.fieldType.registry.apiData'),
  ApiCheckboxClassGroup: $t('dev.fieldType.registry.apiData'),
  ApiSelectTable: $t('dev.fieldType.registry.apiData'),
  Divider: $t('dev.fieldType.registry.layout'),
  IconPicker: $t('dev.fieldType.registry.layout'),
  KeyValueEditor: $t('dev.fieldType.registry.layout'),
  LabelValueEditor: $t('dev.fieldType.registry.layout'),
  EditTable: $t('dev.fieldType.registry.layout'),
};

/** 按分组整理后的控件列表，供 form-designer 左侧面板和组件类型下拉使用 */
export const componentSelectGroups: { items: any[]; label: string }[] = [];

/** 组件类型下拉选项（直接从 componentData 生成，包含所有组件） */
export const componentSelectOptions: { label: string; options: any[] }[] = [];

export const componentPropsData: any[] = [
  {
    fieldName: 'componentConfig',
    label: $t('dev.fieldType.registry.componentConfig'),
    component: 'Divider',
    formItemClass: 'col-span-12',
    componentProps: {},
    hideLabel: true,
    renderComponentContent: () => {
      return {
        default: () => {
          return $t('dev.fieldType.registry.componentConfig');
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
      // 记录组件类型映射
      formComponentTypeMap[item.value] = item.type || 'form';
      // display 类型组件也加入 formComponentData，用于构建 componentMapData
      formComponentData.push(item);
    });
    modList.forEach((item) => {
      const props = item.props || [];
      props.forEach((itemm: any) => {
        // 子项追加show控制是否显示（用show而非if，避免DOM移除触发vee-validate重注册死循环）
        // 子项自带的 dependencies（如 componentProps）合并进来，触发字段并集
        itemm.dependencies = {
          show: (values: any) => {
            return values.component === item.value;
          },
          ...itemm.dependencies,
          triggerFields: [
            ...new Set([
              'component',
              ...(itemm.dependencies?.triggerFields || []),
            ]),
          ],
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

// 按分组整理所有组件（用于表单设计器的组件选择下拉，包含回显组件）
const groupOrder = [
  $t('dev.fieldType.registry.basicInput'),
  $t('dev.fieldType.registry.apiData'),
  $t('dev.fieldType.registry.dateUpload'),
  $t('dev.fieldType.registry.selector'),
  $t('dev.fieldType.registry.layout'),
];
const grouped: Record<string, any[]> = {};
componentData.forEach((item: any) => {
  const group = groupMap[item.value] || $t('dev.fieldType.registry.basicInput');
  (grouped[group] ||= []).push(item);
});
groupOrder.forEach((label) => {
  if (grouped[label]) {
    componentSelectGroups.push({ items: grouped[label], label });
    componentSelectOptions.push({
      label,
      options: grouped[label].map((item: any) => ({
        label: `${item.label} | ${item.value}`,
        value: item.value,
      })),
    });
  }
});
