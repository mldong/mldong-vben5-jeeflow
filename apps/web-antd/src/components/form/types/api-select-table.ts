/**
 * ApiSelectTable 表格选择器组件
 *
 * 类型复用说明：
 * - ApiSelectTableProps: Vue 组件 props 类型，可直接用于 defineProps<ApiSelectTableProps>()
 * - ApiSelectTableComponentConfig: 设计器中 ext 存储的字段配置格式
 */

import type { CommonComponentOptionsItem } from './common';

/** ApiSelectTable 组件配置（设计器 ext 存储格式） */
export interface ApiSelectTableComponentConfig {
  /** 数据接口 */
  api?: string;
  /** 表格列定义（支持 field/title 或 label/value 格式） */
  columns?: CommonComponentOptionsItem[];
  /** 显示字段 */
  labelField?: string;
  /** 值字段 */
  valueField?: string;
  /** 弹窗类型 */
  modalType?: 'drawer' | 'modal';
  /** 搜索字段配置（LabelValueEditor 格式） */
  searchKeys?: CommonComponentOptionsItem[];
  /** 弹窗宽度 */
  width?: number;
  /** 多选 */
  multiple?: boolean;
}

/** ApiSelectTable 列定义（支持多种格式兼容） */
export interface ApiSelectTableColumn {
  field?: string;
  dataIndex?: string;
  title?: string;
  label?: string;
  value?: string;
  width?: number;
}

/** ApiSelectTable 搜索字段定义 */
export interface ApiSelectTableSearchKey {
  label: string;
  value: string;
}

/** ApiSelectTable Vue 组件 Props 类型
 *
 * 使用示例：
 * ```vue
 * <script setup lang="ts">
 * import type { ApiSelectTableProps } from '@/components/form/types';
 *
 * const props = withDefaults(defineProps<ApiSelectTableProps>(), {
 *   labelField: 'name',
 *   valueField: 'id',
 *   modalType: 'modal',
 *   multiple: false,
 *   showSearch: true,
 *   columns: () => [],
 *   searchKeys: () => [],
 *   params: () => ({}),
 * });
 * </script>
 * ```
 */
export interface ApiSelectTableProps extends ApiSelectTableComponentConfig {
  /** 占位文本 */
  placeholder?: string;
  /** 是否显示搜索框 */
  showSearch?: boolean;
  /** 请求额外参数 */
  params?: Record<string, any>;
  /** 当前值（v-model） */
  value?: any;
}
