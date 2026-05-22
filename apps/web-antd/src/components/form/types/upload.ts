/**
 * Upload 组件配置类型
 */

/** Upload 组件配置 */
export interface UploadComponentConfig {
  /** 接受的文件类型 */
  accept?: string;
  /** 接口地址 */
  action?: string;
  /** 列表类型 */
  listType?: 'picture' | 'picture-card' | 'text';
  /** 最大文件个数 */
  maxNumber?: number;
  /** 单文件大小 */
  maxSize?: number;
  /** 是否多选 */
  multiple?: boolean;
}
