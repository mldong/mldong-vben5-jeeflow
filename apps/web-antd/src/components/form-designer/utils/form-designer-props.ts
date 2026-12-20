import type { Ref } from 'vue';

/**
 * 表单设计器属性面板非 ext 顶层字段列表
 * 这些字段存储在 record 顶层，而非 ext 对象中
 */
export const FORM_DESIGNER_TOP_LEVEL_FIELDS = [
  'isTree',
  'sort',
  'formType',
  'icon',
  'otherRemark',
];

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
      // 表单属性：区分 ext 字段和顶层字段
      // record 可能来自 Vue/LogicFlow 响应式对象，嵌套代理不可 structuredClone，按 JSON 深拷贝
      if (!props.value) return;
      /* eslint-disable unicorn/prefer-structured-clone */
      const baseValue = JSON.parse(JSON.stringify(props.value));
      /* eslint-enable unicorn/prefer-structured-clone */
      const currentExt = baseValue?.ext || {};
      const newExt = { ...currentExt };
      const topLevelUpdates: Record<string, any> = {};

      fieldsChanged.forEach((field) => {
        if (field.startsWith('ext.')) {
          // ext.xxx 字段，存到 ext 对象
          const extKey = field.slice(4);
          newExt[extKey] = values.ext?.[extKey];
        } else if (FORM_DESIGNER_TOP_LEVEL_FIELDS.includes(field)) {
          // 非 ext 顶层字段，存到 record 顶层
          topLevelUpdates[field] = values[field];
        } else {
          // 其他字段，存到 ext 对象（兼容旧逻辑）
          newExt[field] = values[field];
        }
      });

      baseValue.ext = newExt;
      // 合并顶层字段更新
      Object.assign(baseValue, topLevelUpdates);
      emit('update:value', baseValue);
    }
  };
}
