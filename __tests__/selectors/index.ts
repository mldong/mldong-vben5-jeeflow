/**
 * 选择器规范入口
 * 根据 UI 框架导出对应的选择器
 */

import type { UiFramework } from '../config';

import { antdSelectors } from './antd';

export type { antdSelectors };

export type SelectorModule = typeof antdSelectors;

export const selectorsMap: Partial<Record<UiFramework, SelectorModule>> = {
  antd: antdSelectors,
  // element-plus, naive-ui 待添加
};

export function getSelectors(uiFramework: UiFramework): SelectorModule {
  return selectorsMap[uiFramework] || antdSelectors;
}
