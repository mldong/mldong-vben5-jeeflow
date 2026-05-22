/**
 * Input 组件配置类型
 */

/** Input 组件配置 */
export interface InputComponentConfig {
  /** 类型 */
  type?: 'color' | 'hidden' | 'number' | 'password' | 'text';
  /** 最大长度 */
  maxlength?: number;
  /** 前辍图标 */
  prefix?: string;
  /** 后辍图标 */
  suffix?: string;
  /** 前置标签 */
  addonBefore?: string;
  /** 后置标签 */
  addonAfter?: string;
}
