/**
 * ApiTreeSelect 组件配置类型（远程树）
 */

import type { ComponentOptionsItem } from './common';

/** ApiTreeSelect 组件配置 */
export interface ApiTreeSelectComponentConfig {
  /** 接口地址 */
  api?: string;
  /** 回显的key */
  viewLabelKey?: string;
  /** 是否立即请求接口 */
  immediate?: boolean;
  /** 请求参数 */
  params?: unknown;
}
