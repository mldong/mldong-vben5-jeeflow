/**
 * InputPassword 组件配置类型
 */

/** InputPassword 组件配置 */
export interface InputPasswordComponentConfig {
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
  /** 显示切换按钮 */
  visibilityToggle?: boolean;
}
