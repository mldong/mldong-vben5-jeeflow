/**
 * UserSelect 组件类型定义
 *
 * 类型复用说明：
 * - UserSelectComponentConfig: 设计器 ext 配置格式
 * - UserSelectProps: Vue 组件 props 类型
 */

/** UserSelect 组件配置（设计器 ext 存储格式） */
export interface UserSelectComponentConfig {
  /** 打开方式 */
  openType?: 'drawer' | 'modal';
  /** 宽度 */
  width?: string;
  /** 是否多选 */
  multiple?: boolean;
  /** 标题 */
  title?: string;
}

/** UserSelect Vue 组件 Props 类型 */
export interface UserSelectProps extends UserSelectComponentConfig {
  /** 占位文本 */
  placeholder?: string;
  /** 当前值（v-model） */
  value?: any;
}
