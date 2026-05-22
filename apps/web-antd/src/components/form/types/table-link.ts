/**
 * TableLink 组件配置类型（表格链接/路由跳转）
 */

/** TableLink 组件配置 */
export interface TableLinkComponentConfig {
  /** 显示文本 */
  label?: string;
  /** 额外传递的query参数 */
  query?: Array<{ key: string; value: string }>;
  /** 路由名称 */
  routeName?: string;
  /** 路由地址 */
  routePath?: string;
}
