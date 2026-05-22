/**
 * ApiCheckboxClassGroup 组件配置类型（远程分组多选）
 */

/** ApiCheckboxClassGroup 组件配置 */
export interface ApiCheckboxClassGroupComponentConfig {
  /** 接口地址 */
  api?: string;
  /** 返回字段 */
  resultField?: string;
  /** 选项label */
  labelField?: string;
  /** 选项value */
  valueField?: string;
  /** 是否立即请求接口 */
  immediate?: boolean;
  /** 是否将number值转化为string */
  numberToString?: boolean;
  /** 请求参数 */
  params?: unknown;
}
