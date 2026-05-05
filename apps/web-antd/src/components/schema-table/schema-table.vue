<script setup lang="ts">
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue';

import { Page } from '@vben/common-ui';

import { Spin } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';
import {
  schemaToSearchFormOptions,
  schemaToTableColumns,
  useSchemaStore,
} from '#/store/schema';

interface Props {
  tableName: string;
  api?: string; // 自定义API地址，如果不提供则使用默认的分页API
  pageSize?: number;
  showActions?: boolean; // 是否显示操作列
  actionColumn?: any; // 自定义操作列
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
  showActions: false,
  api: undefined,
  actionColumn: {},
});

const schemaStore = useSchemaStore();

// 使用computed来获取schema，这样会在schema store更新时自动响应
const schema = computed(() => {
  if (props.tableName) {
    // 使用schema store的getter来获取转换后的表格配置
    const rawSchema = schemaStore.cache[props.tableName];
    if (rawSchema) {
      return rawSchema;
    }
  }
  return null;
});

const tableNotExist = ref(false);
const GridRef = shallowRef<null | {
  formOptions: any;
  Grid: any;
  gridApi: any;
}>(null);
const schemaLoaded = computed(() => {
  return !!schema.value && Object.keys(schema.value).length > 0;
});

// 监听tableName变化，加载schema数据
watch(
  () => props.tableName,
  async (newTableName) => {
    if (newTableName) {
      tableNotExist.value = false;
      try {
        await schemaStore.requestData(newTableName);
      } catch (error) {
        console.error('Failed to load schema:', error);
        tableNotExist.value = true;
      }
    }
  },
  { immediate: true },
);

// 初始化时加载schema
onMounted(() => {
  if (props.tableName) {
    schemaStore.requestData(props.tableName).catch(() => {
      tableNotExist.value = true;
    });
  }
});

// 创建表格组件
function createGrid() {
  if (!schema.value || !schemaLoaded.value) return;

  // 动态API地址
  const apiUrl = props.api || `/lowCode/${props.tableName}/page`;

  const gridOptions: VxeGridProps<any> = {
    border: false,
    height: 'auto',
    keepSource: true,
    pagerConfig: {},
    columns: getTableColumns(),
    toolbarConfig: {
      refresh: true, // 刷新
      print: false, // 打印
      export: false, // 导出
      zoom: true, // 最大化最小化
    },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return requestClient.post(apiUrl, {
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
  };

  const gridEvents: VxeGridListeners<any> = {
    // 可以在这里添加表格事件
  };

  const formOptions = schemaToSearchFormOptions(schema.value);
  // 创建表格实例
  const [GridComponent, gridApi] = useVbenVxeGrid({
    formOptions,
    gridOptions,
    gridEvents,
  });

  GridRef.value = {
    Grid: GridComponent,
    gridApi,
    formOptions,
  };
}

// 获取表格列配置
function getTableColumns() {
  if (!schema.value) return [];

  // 使用新的转换方法获取表格列配置
  const columns = schemaToTableColumns(schema.value);

  // 添加操作列
  if (props.showActions) {
    columns.push({
      width: 200,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
      ...props.actionColumn,
    });
  }

  return columns;
}

// 当schema加载完成时创建Grid
watch(
  schemaLoaded,
  async (loaded) => {
    if (loaded) {
      // 确保DOM更新后再创建Grid
      await nextTick();
      GridRef.value = null;
      await nextTick();
      createGrid();
    }
  },
  { immediate: true },
);

// 计算属性：是否显示Grid组件
const showGrid = computed(() => GridRef.value && schemaLoaded.value);
</script>

<template>
  <Page auto-content-height>
    <div
      v-if="tableNotExist"
      class="flex h-64 items-center justify-center text-red-500"
    >
      表格配置不存在！
    </div>
    <div
      v-else-if="!schemaLoaded"
      class="flex h-64 items-center justify-center"
    >
      <Spin size="large" />
    </div>
    <component
      :is="GridRef?.Grid"
      v-else-if="showGrid"
      :show-search-form="GridRef?.formOptions?.schema?.length !== 0"
    >
      <template #ACTION="{ row }">
        <slot name="actions" :row="row"></slot>
      </template>
    </component>
  </Page>
</template>

<style scoped>
.query-form {
  margin-bottom: 1rem;
}

.table-container {
  overflow-x: auto;
}
</style>
