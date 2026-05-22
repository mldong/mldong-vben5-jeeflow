/**
 * Divider 组件配置类型
 */

/** Divider 组件配置 */
export interface DividerComponentConfig {
  /** 是否虚线 */
  dashed?: boolean;
  /** 标题位置 */
  orientation?: 'center' | 'left' | 'right';
  /** 普通正文样式 */
  plain?: boolean;
  /** 类型 */
  type?: 'horizontal' | 'vertical';
}
