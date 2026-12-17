<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

import { Tree } from 'ant-design-vue';

import { sysDeptTree } from '#/api/sys/dept';

const props = withDefaults(
  defineProps<{
    deptData?: any[];
    disabled?: boolean;
    loadRemote?: boolean;
    searchValue?: string;
    value?: (number | string)[];
  }>(),
  {
    value: () => [],
    searchValue: '',
    deptData: undefined,
    loadRemote: true,
    disabled: false,
  },
);

const emit = defineEmits(['update:value', 'check']);

const treeData = ref<any[]>([]);
const expandedKeys = ref<(number | string)[]>([]);
const checkedKeys = ref<(number | string)[]>([]);
const autoExpandParent = ref<boolean>(true);
const listData = ref<any[]>([]);

const flattenTree = (tree: Array<any>): any[] => {
  const result: any[] = [];

  const traverse = (nodes: Array<any>, parentKey?: number | string) => {
    nodes.forEach((node) => {
      const { children, ...rest } = node;
      result.push({ ...rest, parentKey });
      if (children && children.length > 0) {
        traverse(children, node.id);
      }
    });
  };

  traverse(tree);
  return result;
};

watch(
  () => props.deptData,
  (value) => {
    if (value === undefined) return;
    treeData.value = value || [];
    listData.value = flattenTree(treeData.value);
    if (treeData.value.length > 0 && expandedKeys.value.length === 0) {
      expandedKeys.value = [treeData.value[0]?.id].filter(Boolean);
    }
  },
  { immediate: true },
);

onMounted(() => {
  if (!props.loadRemote || props.deptData !== undefined) return;
  sysDeptTree({}).then((res) => {
    treeData.value = res || [];
    listData.value = flattenTree(treeData.value);
    if (treeData.value.length > 0) {
      expandedKeys.value = [treeData.value[0]?.id].filter(Boolean);
    }
  });
});

const getParentKey = (
  key: number | string,
  tree: Array<any>,
): number | string | undefined => {
  if (!tree || tree.length === 0) return undefined;

  for (const node of tree) {
    if (node.children && node.children.some((item: any) => item.id === key)) {
      return node.id;
    }
    if (node.children) {
      const parentKey = getParentKey(key, node.children);
      if (parentKey !== undefined) {
        return parentKey;
      }
    }
  }
  return undefined;
};

const onExpand = (keys: any) => {
  expandedKeys.value = keys;
  autoExpandParent.value = false;
};

const onCheck = (mCheckedKeys: any) => {
  checkedKeys.value = mCheckedKeys;
  emit('update:value', mCheckedKeys);
  emit('check', mCheckedKeys);
};

watch(
  () => props.value,
  (value) => {
    if (value) {
      checkedKeys.value = value as any;
    }
  },
  {
    immediate: true,
  },
);

// 监听外部传入的搜索值
watch(
  () => props.searchValue,
  (value) => {
    if (!value) {
      expandedKeys.value = treeData.value.map((node: any) => node.id);
      return;
    }
    const expanded = listData.value
      .map((item: any) => {
        if (item.name && item.name.includes(value)) {
          return getParentKey(item.id, treeData.value);
        }
        return null;
      })
      .filter((item, i, self) => item && self.indexOf(item) === i);
    expandedKeys.value = expanded as any;
    autoExpandParent.value = true;
  },
);

watch(treeData, (newTreeData) => {
  listData.value = flattenTree(newTreeData);
  // 当树数据更新时，过滤掉无效的 checkedKeys
  if (checkedKeys.value.length > 0) {
    const validKeys: any[] = [];
    const collectKeys = (nodes: any[]) => {
      for (const node of nodes) {
        validKeys.push(node.id);
        if (node.children?.length) {
          collectKeys(node.children);
        }
      }
    };
    collectKeys(newTreeData);
    const validSet = new Set(validKeys);
    checkedKeys.value = checkedKeys.value.filter((key) => validSet.has(key));
  }
});
</script>
<template>
  <Tree
    checkable
    check-strictly
    :disabled="disabled"
    :tree-data="treeData"
    :show-line="true"
    @expand="onExpand"
    @check="onCheck"
    :selectable="false"
    :expanded-keys="expandedKeys"
    :checked-keys="checkedKeys"
    :auto-expand-parent="autoExpandParent"
    :field-names="{ title: 'name', key: 'id' }"
  >
    <template #title="{ name: title }">
      <span v-if="title && title.includes(searchValue)">
        {{ title.substring(0, title.indexOf(searchValue)) }}
        <span style="color: #f50">{{ searchValue }}</span>
        {{ title.substring(title.indexOf(searchValue) + searchValue.length) }}
      </span>
      <span v-else>{{ title }}</span>
    </template>
  </Tree>
</template>
