<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    childrenField?: string;
    displaySeparator?: string;
    options?: Array<any>;
    pathSeparator?: string; // 新增属性，用于层级路径分隔符
    separator?: string;
    value?: Array<number | string> | null | number | string | undefined;
  }>(),
  {
    separator: ',',
    displaySeparator: ', ',
    pathSeparator: '\\', // 默认路径分隔符为斜杠
    value: undefined,
    options: () => [],
    childrenField: 'children',
  },
);
defineEmits(['update:value']);
// 递归查找选项并返回包含路径信息的对象（支持树形结构）
const findOptionWithPath = (
  value: number | string,
  options: any[],
  parentPath: string[] = [],
): undefined | { option: any; path: string[] } => {
  for (const option of options) {
    // eslint-disable-next-line eqeqeq
    if (option.value == value) {
      return {
        option,
        path: [...parentPath, option.label],
      };
    }
    if (option[props.childrenField] && option[props.childrenField].length > 0) {
      const found = findOptionWithPath(value, option[props.childrenField], [
        ...parentPath,
        option.label,
      ]);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
};
const displayValue = computed(() => {
  // 如果没有选项或值为空，直接返回值
  if (
    !props.options ||
    props.options.length === 0 ||
    props.value === undefined ||
    props.value === null
  ) {
    return props.value;
  }
  let values = props.value;
  if (typeof values === 'string' && values.includes(props.separator)) {
    values = values.split(props.separator);
  }
  // 处理数组值（多选情况）
  if (Array.isArray(values)) {
    const labels = values.map((val) => {
      const result = findOptionWithPath(val, props.options!);
      if (result) {
        // 如果是树形结构，返回路径形式的标签
        return result.path.join(props.pathSeparator);
      }
      return val;
    });
    return labels.join(props.displaySeparator);
  }

  // 处理单个值
  const result = findOptionWithPath(values, props.options);
  if (result) {
    // 如果是树形结构，返回路径形式的标签
    return result.path.join(props.pathSeparator);
  }
  return props.value;
});
</script>
<template>
  <span>{{ displayValue }}</span>
</template>
<style lang="scss" scoped></style>
