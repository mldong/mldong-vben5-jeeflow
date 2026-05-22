/**
 * Switch 组件配置类型
 */

/** Switch 组件配置 */
export interface SwitchComponentConfig {
  /** 数据类型 */
  dataType?: 'boolean' | 'number' | 'string';
  /** 选中时的值 */
  checkedValue?: string;
  /** 非选中时的值 */
  unCheckedValue?: string;
}
