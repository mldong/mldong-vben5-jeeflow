/**
 * ApiDict 组件配置类型
 */

/** ApiDict 组件配置 */
export interface ApiDictComponentConfig {
  /** 字典编码 */
  code?: string;
  /** 数据类型 */
  dataType?: 'number' | 'string';
  /** 渲染类型 */
  renderType?: 'RadioGroup' | 'Select';
  /** 是否按钮 */
  isBtn?: boolean;
}
