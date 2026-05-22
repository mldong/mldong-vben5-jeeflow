import type { Ref } from 'vue';

import { toRaw } from 'vue';

/**
 * 表单设计器属性面板工具函数
 */

/**
 * 创建统一的 handleValuesChange 回调
 * 用于表单设计器中各组件的属性变化监听
 *
 * @param options 配置选项
 * @param options.emit - emit 函数，用于触发更新
 * @param options.props - props 对象，用于访问 value
 * @param options.currentRow - 当前行数据的 computed getter/setter
 * @param options.isSettingValues - 防抖标志 ref
 * @returns handleValuesChange 回调函数
 */
export function createFormDesignerHandleValuesChange(options: {
  currentRow?: Ref<any>;
  emit: (event: string, ...args: any[]) => void;
  isSettingValues: Ref<boolean>;
  props: Record<string, any>;
}) {
  const { emit, props, currentRow, isSettingValues } = options;

  return (values: Record<string, any>, fieldsChanged: string[]) => {
    if (isSettingValues.value) return;

    if (currentRow) {
      // 控件属性：处理 ext.xxx 格式字段
      const updates: any = {};
      fieldsChanged.forEach((field) => {
        if (field.startsWith('ext.')) {
          const extKey = field.slice(4);
          updates.ext = {
            ...updates.ext,
            [extKey]: values.ext?.[extKey],
          };
        } else {
          updates[field] = values[field];
        }
      });
      // 深层合并 ext，避免覆盖丢失已有的 ext 键（如 ApiSelectTable_xxx）
      if (updates.ext) {
        updates.ext = {
          ...currentRow.value.ext,
          ...updates.ext,
        };
      }
      currentRow.value = { ...currentRow.value, ...updates };
    } else {
      // 表单属性：将字段合并到 ext 对象中
      // 注意：使用 toRaw + structuredClone 深拷贝，避免 Vue 响应式对象导致克隆失败
      const rawRecord = toRaw(props.value);
      if (!rawRecord) return;
      const baseValue = structuredClone(rawRecord);
      const currentExt = baseValue?.ext || {};
      const newExt = { ...currentExt };
      fieldsChanged.forEach((field) => {
        if (field.startsWith('ext.')) {
          const extKey = field.slice(4);
          newExt[extKey] = values.ext?.[extKey];
        } else {
          newExt[field] = values[field];
        }
      });
      baseValue.ext = newExt;
      emit('update:value', baseValue);
    }
  };
}
