/**
 * 表单设计器 record 数据结构类型定义
 * 对应 form-designer.vue 的 props.record 类型
 */

// 从表单组件目录引入并导出所有组件配置类型
import type {
  AiEditorComponentConfig,
  ApiCascaderComponentConfig,
  ApiCheckboxClassGroupComponentConfig,
  ApiCheckboxGroupComponentConfig,
  ApiDictComponentConfig,
  ApiRadioClassGroupComponentConfig,
  ApiRadioGroupComponentConfig,
  ApiSelectComponentConfig,
  ApiSelectTableComponentConfig,
  ApiTreeSelectComponentConfig,
  AvatarComponentConfig,
  CheckboxClassGroupComponentConfig,
  CheckboxGroupComponentConfig,
  ComponentOptionsItem,
  DatePickerComponentConfig,
  DividerComponentConfig,
  EditTableComponentConfig,
  IconPickerComponentConfig,
  InputComponentConfig,
  InputNumberComponentConfig,
  InputPasswordComponentConfig,
  KeyValueEditorComponentConfig,
  LabelValueEditorComponentConfig,
  RadioClassGroupComponentConfig,
  RadioGroupComponentConfig,
  RangePickerComponentConfig,
  SelectComponentConfig,
  SwitchComponentConfig,
  TableLinkComponentConfig,
  TextareaComponentConfig,
  UploadComponentConfig,
} from '../form/types';

export type {
  AiEditorComponentConfig,
  ApiCascaderComponentConfig,
  ApiCheckboxClassGroupComponentConfig,
  ApiCheckboxGroupComponentConfig,
  ApiDictComponentConfig,
  ApiRadioClassGroupComponentConfig,
  ApiRadioGroupComponentConfig,
  ApiSelectComponentConfig,
  ApiSelectTableComponentConfig,
  ApiTreeSelectComponentConfig,
  AvatarComponentConfig,
  CheckboxClassGroupComponentConfig,
  CheckboxGroupComponentConfig,
  ComponentOptionsItem,
  DatePickerComponentConfig,
  DividerComponentConfig,
  EditTableComponentConfig,
  IconPickerComponentConfig,
  InputComponentConfig,
  InputNumberComponentConfig,
  InputPasswordComponentConfig,
  KeyValueEditorComponentConfig,
  LabelValueEditorComponentConfig,
  RadioClassGroupComponentConfig,
  RadioGroupComponentConfig,
  RangePickerComponentConfig,
  SelectComponentConfig,
  SwitchComponentConfig,
  TableLinkComponentConfig,
  TextareaComponentConfig,
  UploadComponentConfig,
};

// ==================== 核心类型定义 ====================

/** 基础字段 ext 行为配置 */
export interface SchemaFieldExtBehavior {
  /** 必填 */
  required?: 0 | 1;
  /** 栅格数（原始24栅格，转为tailwind后只能是12栅格） */
  span?: number;
  /** 提示语 */
  help?: string;
  /** 占位文本 */
  placeholder?: string;
  /** 新增隐藏 */
  addHide?: 0 | 1;
  /** 编辑隐藏 */
  editHide?: 0 | 1;
  /** 详情隐藏 */
  viewHide?: 0 | 1;
  /** 列表隐藏 */
  listHide?: 0 | 1;
  /** 新增禁用 */
  addDisabled?: 0 | 1;
  /** 编辑禁用 */
  editDisabled?: 0 | 1;
}

/** 搜索配置 */
export interface SchemaFieldExtSearch {
  /** 可搜索 */
  search?: 0 | 1;
  /** 搜索类型: BT(区间) | EQ(等值) | IN(包含) | LIKE(模糊) */
  searchType?: 'BT' | 'EQ' | 'IN' | 'LIKE';
  /** 搜索栅格 */
  searchSpan?: number;
}

/** 布局与高级配置 */
export interface SchemaFieldExtLayout {
  /** 表格列最小宽度 */
  minWidth?: string;
  /** 表格列宽度 */
  width?: string;
  /** 表单标签宽度 */
  labelWidth?: string;
  /** 搜索标签宽度 */
  searchLabelWidth?: string;
  /** 受控字段名（该字段显示/隐藏受哪个字段控制） */
  controlledFieldName?: string;
  /** 受控字段值（受控字段为何值时显示，多个用英文逗号分割） */
  controlledFieldValue?: string;
}

/** 通用字段 ext 配置 */
export interface SchemaFieldExtCommon
  extends SchemaFieldExtBehavior, SchemaFieldExtLayout, SchemaFieldExtSearch {
  /** 组件专属配置前缀：ext.{组件名}_{属性名} */
  [key: string]: any;
}

// ==================== 组件配置映射 ====================

/** 组件名联合类型 */
export type ComponentType =
  | 'AiEditor'
  | 'ApiCascader'
  | 'ApiCheckboxClassGroup'
  | 'ApiCheckboxGroup'
  | 'ApiDict'
  | 'ApiRadioClassGroup'
  | 'ApiRadioGroup'
  | 'ApiSelect'
  | 'ApiSelectTable'
  | 'ApiTreeSelect'
  | 'Avatar'
  | 'CheckboxClassGroup'
  | 'CheckboxGroup'
  | 'DatePicker'
  | 'Divider'
  | 'EditTable'
  | 'IconPicker'
  | 'Input'
  | 'InputNumber'
  | 'InputPassword'
  | 'KeyValueEditor'
  | 'LabelValueEditor'
  | 'RadioClassGroup'
  | 'RadioGroup'
  | 'RangePicker'
  | 'Select'
  | 'Switch'
  | 'TableLink'
  | 'Textarea'
  | 'Upload';

/** 组件配置映射表（Record 形式，更易维护和扩展） */
export interface ComponentConfigMap {
  AiEditor: AiEditorComponentConfig;
  ApiCascader: ApiCascaderComponentConfig;
  ApiCheckboxClassGroup: ApiCheckboxClassGroupComponentConfig;
  ApiCheckboxGroup: ApiCheckboxGroupComponentConfig;
  ApiDict: ApiDictComponentConfig;
  ApiRadioClassGroup: ApiRadioClassGroupComponentConfig;
  ApiRadioGroup: ApiRadioGroupComponentConfig;
  ApiSelect: ApiSelectComponentConfig;
  ApiSelectTable: ApiSelectTableComponentConfig;
  ApiTreeSelect: ApiTreeSelectComponentConfig;
  Avatar: AvatarComponentConfig;
  CheckboxClassGroup: CheckboxClassGroupComponentConfig;
  CheckboxGroup: CheckboxGroupComponentConfig;
  DatePicker: DatePickerComponentConfig;
  Divider: DividerComponentConfig;
  EditTable: EditTableComponentConfig;
  IconPicker: IconPickerComponentConfig;
  Input: InputComponentConfig;
  InputNumber: InputNumberComponentConfig;
  InputPassword: InputPasswordComponentConfig;
  KeyValueEditor: KeyValueEditorComponentConfig;
  LabelValueEditor: LabelValueEditorComponentConfig;
  RadioClassGroup: RadioClassGroupComponentConfig;
  RadioGroup: RadioGroupComponentConfig;
  RangePicker: RangePickerComponentConfig;
  Select: SelectComponentConfig;
  Switch: SwitchComponentConfig;
  TableLink: TableLinkComponentConfig;
  Textarea: TextareaComponentConfig;
  Upload: UploadComponentConfig;
}

/** 根据组件名获取对应的 ext 配置类型 */
export type GetComponentExt<T extends ComponentType> = ComponentConfigMap[T];

/** 根据组件名获取完整字段类型（基础 + ext） */
export type SchemaFieldWithExt<T extends ComponentType> = {
  component: T;
  dataType?: string;
  defaultValue?: unknown;
  ext?: Partial<ComponentConfigMap[T]> & SchemaFieldExtCommon;
  fieldCamelName?: string;
  fieldName: string;
  fieldSize?: number;
  isPrimary?: 0 | 1;
  nullable?: 0 | 1;
  remark: string;
  schemaId?: number | string;
};

// ==================== Schema Field ====================

/** 单个 Schema 字段（对应 columns 数组中的项） */
export interface SchemaField {
  /** 组件类型：Input | Select | ApiSelect | ApiSelectTable | DatePicker 等 */
  component: string;
  /** 数据类型 */
  dataType?: string;
  /** 默认值 */
  defaultValue?: unknown;
  /** 字段扩展配置（包含通用配置 + 组件专属配置） */
  ext?: Partial<Record<string, any>> & SchemaFieldExtCommon;
  /** 驼峰命名字段名（用于前端） */
  fieldCamelName?: string;
  /** 字段名称（英文） */
  fieldName: string;
  /** 字段长度 */
  fieldSize?: number;
  /** 是否主键（0=否，1=是） */
  isPrimary?: 0 | 1;
  /** 允许为空（0=否，1=是） */
  nullable?: 0 | 1;
  /** 字段注释（中文） */
  remark: string;
  /** 所属 Schema ID */
  schemaId?: number | string;
}

// ==================== Schema Ext Config ====================

/** Schema 表单级别 ext 配置 */
export interface SchemaExtConfig {
  /** 表单布局 */
  layout?: 'horizontal' | 'inline' | 'vertical';
  /** 标签宽度 */
  labelWidth?: number | string;
  /** 搜索表单布局 */
  searchLayout?: 'horizontal' | 'inline' | 'vertical';
  /** 搜索标签宽度 */
  searchLabelWidth?: number | string;
  /** 搜索标签对齐方式 */
  searchLabelAlign?: 'left' | 'right';
  /** 标签对齐方式 */
  labelAlign?: 'left' | 'right';
  /** 弹窗宽度（如 500px, 50%） */
  dialogWidth?: string;
  /** 隐藏菜单 */
  hideMenu?: boolean;
  /** 生成路由 */
  isCreateRoute?: boolean;
  /** 异步元数据 */
  async?: boolean;
  /** 忽略同步 */
  ignoreSync?: boolean;
}

// ==================== Form Designer Record ====================

/** 表单设计器 record 类型（完整结构） */
export interface FormDesignerRecord {
  /** Schema ID */
  id?: number | string;
  /** 菜单标题 */
  title?: string;
  /** 字段列表 */
  columns?: SchemaField[];
  /** 表单级别扩展配置 */
  ext?: SchemaExtConfig;
}

/** form-designer.vue 的 props 定义 */
export interface FormDesignerProps {
  /** 表单设计器数据对象 */
  record: FormDesignerRecord;
}

/** 表单设计器 emits 定义 */
export interface FormDesignerEmits {
  (e: 'save' | 'update:record', value: FormDesignerRecord): void;
}

// ==================== Component Groups ====================

/** 控件分组项 */
export interface ComponentGroupItem {
  /** 组件值（用于注册） */
  value: string;
  /** 组件标签（中文名） */
  label: string;
  /** 组件图标 */
  icon?: string;
  /** 组件类型 */
  type?: 'display' | 'form';
  /** 组件专属配置 */
  props?: SchemaFieldExtCommon[];
}

/** 控件分组 */
export interface ComponentGroup {
  /** 分组标签 */
  label: string;
  /** 分组下的控件列表 */
  items: ComponentGroupItem[];
}
