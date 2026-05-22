/**
 * EditTable 组件配置类型
 */

/** EditTable 组件配置 */
export interface EditTableComponentConfig {
  /** 表格列定义 */
  columns?: string;
  /** 添加按钮文案 */
  addText?: string;
  /** 最少行数 */
  minRows?: number;
  /** 最多行数 */
  maxRows?: number;
  /** 显示行号 */
  showIndex?: boolean;
}
