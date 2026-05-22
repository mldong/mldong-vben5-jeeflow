/**
 * ApiSelect 组件配置类型
 * 用于表单设计器 schema field 的 ext 配置
 */

/** ApiSelect 组件配置 */
export interface ApiSelectComponentConfig {
  /** 接口地址 */
  api?: string;
  /** 返回字段 */
  resultField?: string;
  /** 选项label */
  labelField?: string;
  /** 选项value */
  valueField?: string;
  /** 模式 */
  mode?: 'combobox' | 'multiple' | 'tags';
  /** 是否立即请求接口 */
  immediate?: boolean;
  /** 是否将number值转化为string */
  numberToString?: boolean;
  /** 请求参数 */
  params?: unknown;
}
