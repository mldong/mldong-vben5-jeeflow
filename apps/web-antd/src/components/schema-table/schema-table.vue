<script setup lang="ts">
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { computed, onActivated, onMounted, ref, watch } from 'vue';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';

import { Spin } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';
import { FormDescription } from '#/components/form-description';
import { Icon } from '#/components/icon';
import { $t } from '#/locales';
import {
  normalizeSearchFormValues,
  schemaToFormOptions,
  schemaToSearchFormOptions,
  schemaToTableColumns,
  useSchemaStore,
} from '#/store/schema';

interface Props {
  tableName?: string;
  schemaData?: any;
  api?: string;
  pageSize?: number;
  showActions?: boolean;
  actionColumn?: any;
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
  showActions: false,
  api: undefined,
  actionColumn: {},
  tableName: undefined,
  schemaData: undefined,
});

const schemaStore = useSchemaStore();
const tableNotExist = ref(false);

const detailData = ref({});

// Vben5 标准弹窗
const [ModalModal, ModalApi] = useVbenModal({
  footer: false,
  title: $t('component.schemaTable.detailTitle'),
  onOpenChange(isOpen) {
    if (!isOpen) {
      detailData.value = {};
    }
  },
});
const [DrawerDrawer, DrawerApi] = useVbenDrawer({
  footer: false,
  title: $t('component.schemaTable.detailTitle'),
  onOpenChange(isOpen) {
    if (!isOpen) {
      detailData.value = {};
    }
  },
});
// schema 相关（支持直接传入 schemaData 或通过 tableName 从缓存获取）
const schema = computed(() => {
  // 优先使用直接传入的 schemaData
  if (props.schemaData && Object.keys(props.schemaData).length > 0) {
    return props.schemaData;
  }
  // 否则从缓存获取
  if (!props.tableName) return null;
  return schemaStore.cache[props.tableName] ?? null;
});

// 有效的 tableName（兼容 schemaData 方式和 tableName 方式）
const effectiveTableName = computed(() => {
  // 优先使用 props.tableName
  if (props.tableName) return props.tableName;
  // 其次从 schemaData 中获取
  if (props.schemaData?.tableName) return props.schemaData.tableName;
  return '';
});

// 详情表单配置（添加类型断言避免 TS 泛型推断过深）
const detailFormOptions = computed(() => {
  return schemaToFormOptions(schema.value || {}) as any;
});

// schemaLoaded：直接传入 schemaData 或从缓存加载完成
const schemaLoaded = computed(() => {
  // 直接传入 schemaData 时，直接可用
  if (props.schemaData && Object.keys(props.schemaData).length > 0) {
    return true;
  }
  // 从缓存获取时，需要等待加载
  return !!schema.value && Object.keys(schema.value).length > 0;
});

// 表格配置（修复：内部直接获取列，不嵌套 computed）
const gridOptions = computed<VxeGridProps>(() => {
  if (!schema.value) return {};

  // 直接在这里获取表格列 ✅
  const columns = schemaToTableColumns(schema.value);
  if (props.showActions) {
    columns.push({
      width: 200,
      title: $t('common.operation'),
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
      ...props.actionColumn,
    });
  }

  const apiUrl = props.api || `/lowCode/${effectiveTableName.value}/page`;
  return {
    border: false,
    height: 'auto',
    keepSource: true,
    pagerConfig: { pageSize: props.pageSize },
    columns,
    toolbarConfig: { refresh: true, print: false, export: false, zoom: true },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return requestClient.post(apiUrl, {
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...normalizeSearchFormValues(formValues),
          });
        },
      },
    },
  };
});

// 表格事件
const gridEvents = computed<VxeGridListeners>(() => ({
  cellDblclick: async ({ row }) => {
    if (!row.id) return;
    if (schema.value?.formType === 2) {
      DrawerApi.open();
      DrawerApi.setState({ loading: true });
    } else {
      ModalApi.open();
      ModalApi.setState({
        loading: true,
      });
    }
    try {
      // 改为 POST 请求，id 放请求体
      const res = await requestClient.post(
        `/lowCode/${effectiveTableName.value}/detail`,
        {
          id: row.id,
        },
      );
      detailData.value = res;
    } finally {
      if (schema.value?.formType === 2) {
        DrawerApi.setState({ loading: false });
      } else {
        ModalApi.setState({
          loading: false,
        });
      }
    }
  },
}));

// 搜索表单配置（添加类型断言避免 TS 泛型推断过深）
const formOptions = computed(
  () => schemaToSearchFormOptions(schema.value || {}) as any,
);
const dialogClass = computed(() => {
  return `w-[${schema.value?.ext?.dialogWidth || '60%'}]`;
});

// 使用 computed + any 断言避免类型推断过深的 TS 错误
// 类型推断过深是 vben5 框架的类型定义问题
const gridObj = computed(() => {
  const [Grid, gridApi] = useVbenVxeGrid({
    // 使用 any 简化参数类型，避免泛型推断过深
    formOptions: formOptions.value as any,
    gridOptions: gridOptions.value as any,
    gridEvents: gridEvents.value as any,
  });
  return { Grid, gridApi } as any;
});
// 加载 schema（仅在未直接传入 schemaData 时需要加载）
const loadSchema = async () => {
  // 如果已直接传入 schemaData，不需要加载
  if (props.schemaData && Object.keys(props.schemaData).length > 0) {
    return;
  }
  if (!props.tableName) return;
  tableNotExist.value = false;
  try {
    await schemaStore.requestData(props.tableName);
  } catch {
    tableNotExist.value = true;
  }
};

watch(
  () => [props.tableName, props.schemaData],
  () => loadSchema(),
  { immediate: true },
);
onMounted(() => loadSchema());

// 处理 keepAlive 缓存恢复时的场景
onActivated(() => {
  // 缓存恢复时，如果 schema 未加载则重新加载
  if (!schema.value && props.tableName) {
    loadSchema();
  }
});
</script>

<template>
  <Page auto-content-height>
    <div
      v-if="tableNotExist"
      class="flex h-64 items-center justify-center text-red-500"
    >
      {{ $t('component.schemaTable.tableNotExist') }}
    </div>

    <div
      v-else-if="!schemaLoaded"
      class="flex h-64 items-center justify-center"
    >
      <Spin size="large" />
    </div>

    <component
      :is="gridObj?.Grid"
      v-else
      :show-search-form="formOptions?.schema?.length !== 0"
    >
      <template #toolbar-actions>
        <div
          class="flex items-center justify-center rounded-md border border-orange-200 bg-orange-50 px-4 py-1 text-sm text-orange-500 dark:border-orange-800/30 dark:bg-orange-900/20 dark:text-orange-400"
        >
          <Icon icon="ant-design:info-circle-outlined" class="mr-1 text-base" />
          {{ $t('component.schemaTable.doubleClickTip') }}
        </div>
      </template>

      <template #ACTION="slotProps">
        <slot name="actions" v-bind="slotProps"></slot>
      </template>
    </component>
    <DrawerDrawer :class="dialogClass" v-if="schema?.formType === 2">
      <FormDescription :form-options="detailFormOptions" :data="detailData" />
    </DrawerDrawer>
    <ModalModal v-else :class="dialogClass">
      <FormDescription :form-options="detailFormOptions" :data="detailData" />
    </ModalModal>
  </Page>
</template>

<style scoped>
.query-form {
  margin-bottom: 1rem;
}
</style>
