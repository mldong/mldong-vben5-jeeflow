/**
 * CheckboxClassGroup 组件配置类型（分组多选组）
 */

import type { ComponentOptionsItem } from './common';

/** CheckboxClassGroup 组件配置 */
export interface CheckboxClassGroupComponentConfig {
  /** 选项配置 */
  options?: ComponentOptionsItem[];
  /** 分组列数 */
  groupColumns?: number;
  /** 分组字段 */
  groupKey?: string;
  /** 排序字段 */
  sortKey?: string;
  /** 未分组名称 */
  ungroupedName?: string;
}
