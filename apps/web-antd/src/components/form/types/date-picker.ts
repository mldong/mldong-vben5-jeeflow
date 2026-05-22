/**
 * DatePicker 组件配置类型
 */

/** DatePicker 组件配置 */
export interface DatePickerComponentConfig {
  /** 日期格式化 */
  format?: string;
  /** 日期面板状态 */
  mode?: 'date' | 'decade' | 'month' | 'time' | 'year';
  /** 日期格式化值 */
  valueFormat?: string;
}
