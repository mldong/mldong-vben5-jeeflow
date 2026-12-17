import type { UserScopeInput } from '../components/user-select/user-scope';

/**
 * UserSelect 组件类型定义
 *
 * 类型复用说明：
 * - UserSelectComponentConfig: 设计器 ext 配置格式
 * - UserSelectProps: Vue 组件 props 类型
 */

export type {
  UserScope,
  UserScopeInput,
  UserScopeType,
} from '../components/user-select/user-scope';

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

/** UserSelect 表格列定义 */
export interface UserSelectColumn {
  dataIndex?: string;
  key?: string;
  title?: string;
}

/** UserSelect Vue 组件 Props 类型 */
export interface UserSelectProps extends UserSelectComponentConfig {
  /** 用户列表接口（默认 /sys/user/page；工作流候选场景传 /wf/processTask/candidatePage） */
  api?: string;
  /** CSS 类名 */
  className?: string;
  /** 表格列（默认 用户名/姓名/所属部门；候选场景可只传姓名列） */
  columns?: UserSelectColumn[];
  /** 部门过滤参数名（默认 m_t_IN_deptId，对齐用户管理页惯例） */
  deptField?: string;
  /** 显示字段（默认 realName，用于回显/已选标签） */
  labelField?: string;
  /** 请求额外参数（如候选场景 { processTaskId }） */
  params?: Record<string, any>;
  /** 占位文本 */
  placeholder?: string;
  /** 自定义接口的请求方法，默认 get */
  requestMethod?: 'get' | 'post';
  /** 搜索字段（逗号分隔，默认 userName,realName） */
  searchKeys?: string;
  /** 是否显示左侧部门树（默认 true；候选接口无部门数据可关） */
  showDeptTree?: boolean;
  /** 当前值（v-model） */
  value?: any;
  /** 值字段（默认 id；候选接口返回 userId 时传 userId） */
  valueField?: string;
  /** 值语义：id=值始终是用户ID（valueField 只是候选行里的字段名，如 userId）；field=值取自 valueField 对应字段（如 userName） */
  valueMode?: 'field' | 'id';
  /** 人员范围；缺省为全部 */
  scope?: UserScopeInput;
  /** 当前登录用户部门，运行时范围使用 */
  currentDeptId?: string;
}
