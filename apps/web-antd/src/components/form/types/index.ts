/**
 * 表单组件配置类型统一导出
 * 每个组件的类型定义在其同名文件中
 */

/** 自定义组件类型（仅包含需要特殊处理的组件） */
export type CustomComponentType =
  | 'ApiCheckboxGroup'
  | 'ApiDict'
  | 'ApiRadioGroup'
  | 'ApiSelect'
  | 'ApiTreeSelect'
  | 'ConfigJsonEditor'
  | 'ConfigValueEditor'
  | 'IconPicker'
  | 'PwdConfigEditor'
  | 'SsoConfigEditor';

// 组件配置类型（按字母顺序）
export type { ApiCascaderComponentConfig } from './api-cascader';
export type { ApiCheckboxClassGroupComponentConfig } from './api-checkbox-class-group';
export type { ApiCheckboxGroupComponentConfig } from './api-checkbox-group';
export type { ApiDictComponentConfig } from './api-dict';
export type { ApiRadioClassGroupComponentConfig } from './api-radio-class-group';
export type { ApiRadioGroupComponentConfig } from './api-radio-group';
export type { ApiSelectComponentConfig } from './api-select';
export type { ApiSelectTableComponentConfig } from './api-select-table';
export type { ApiSelectTableColumn } from './api-select-table';
export type { ApiSelectTableProps } from './api-select-table';
export type { ApiSelectTableSearchKey } from './api-select-table';
export type { ApiTreeSelectComponentConfig } from './api-tree-select';
export type { AvatarComponentConfig } from './avatar';
export type { CheckboxClassGroupComponentConfig } from './checkbox-class-group';
export type { CheckboxGroupComponentConfig } from './checkbox-group';
export type { CommonComponentOptionsItem as ComponentOptionsItem } from './common';
export type { DatePickerComponentConfig } from './date-picker';
export type { DividerComponentConfig } from './divider';
export type { EditTableComponentConfig } from './edit-table';
export type { EditorComponentConfig } from './editor';
export type { IconPickerComponentConfig } from './icon-picker';
export type { InputComponentConfig } from './input';
export type { InputNumberComponentConfig } from './input-number';
export type { InputPasswordComponentConfig } from './input-password';
export type { KeyValueEditorComponentConfig } from './key-value-editor';
export type { LabelValueEditorComponentConfig } from './label-value-editor';
export type { RadioClassGroupComponentConfig } from './radio-class-group';
export type { RadioGroupComponentConfig } from './radio-group';
export type { RangePickerComponentConfig } from './range-picker';
export type { SelectComponentConfig } from './select';
export type { SwitchComponentConfig } from './switch';
export type { TableLinkComponentConfig } from './table-link';
export type { TextareaComponentConfig } from './textarea';
export type { UploadComponentConfig } from './upload';
export type { UserSelectComponentConfig } from './user-select';
export type { UserSelectProps } from './user-select';
