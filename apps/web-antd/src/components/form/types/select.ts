/**
 * Select 组件配置类型
 */

import type { CommonComponentOptionsItem } from './common';

/** Select 组件配置 */
export interface SelectComponentConfig {
  /** 数据类型 */
  dataType?: 'boolean' | 'number' | 'string';
  /** 选项配置 */
  options?: CommonComponentOptionsItem[];
}
