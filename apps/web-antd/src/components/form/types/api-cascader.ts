/**
 * ApiCascader 组件配置类型（远程级联选择）
 */

/** ApiCascader 组件配置 */
export interface ApiCascaderComponentConfig {
  /** 接口地址 */
  api?: string;
  /** 返回字段 */
  resultField?: string;
  /** 选项label */
  labelField?: string;
  /** 选项value */
  valueField?: string;
  /** 异步请求参数 */
  asyncFetchParamKey?: string;
  /** 是否立即请求接口 */
  immediate?: boolean;
  /** 是否动态加载 */
  isLoadData?: boolean;
  /** 是否将number值转化为string */
  numberToString?: boolean;
  /** 是否可搜索 */
  showSearch?: boolean;
  /** 请求参数 */
  params?: unknown;
}
