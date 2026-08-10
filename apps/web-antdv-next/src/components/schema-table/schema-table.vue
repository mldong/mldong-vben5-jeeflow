<script setup lang="ts">
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { computed, onMounted, ref, watch } from 'vue';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';

import { Spin } from 'antdv-next';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';
import { FormDescription } from '#/components/form-description';
import { Icon } from '#/components/icon';
import {
  normalizeSearchFormValues,
  schemaToFormOptions,
  schemaToSearchFormOptions,
  schemaToTableColumns,
  useSchemaStore,
} from '#/store/schema';

interface Props {
  tableName: string;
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
});

const schemaStore = useSchemaStore();
const tableNotExist = ref(false);

const detailData = ref({});

// Vben5 标准弹窗
const [ModalModal, ModalApi] = useVbenModal({
  footer: false,
  title: '数据详情',
  onOpenChange(isOpen) {
    if (!isOpen) {
      detailData.value = {};
    }
  },
});
const [DrawerDrawer, DrawerApi] = useVbenDrawer({
  footer: false,
  title: '数据详情',
  onOpenChange(isOpen) {
    if (!isOpen) {
      detailData.value = {};
    }
  },
});
// schema 相关
const schema = computed(() => {
  if (!props.tableName) return null;
  return schemaStore.cache[props.tableName] ?? null;
});

const detailFormOptions = computed(() => {
  return schemaToFormOptions(schema.value || {});
});

const schemaLoaded = computed(() => {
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
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
      ...props.actionColumn,
    });
  }

  const apiUrl = props.api || `/lowCode/${props.tableName}/page`;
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
        `/lowCode/${props.tableName}/detail`,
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

// 搜索表单
const formOptions = computed(() =>
  schemaToSearchFormOptions(schema.value || {}),
);
const dialogClass = computed(() => {
  return `w-[${schema.value?.ext?.dialogWidth || '60%'}]`;
});

const gridObj = computed(() => {
  const [Grid, gridApi] = useVbenVxeGrid({
    formOptions: formOptions.value,
    gridOptions: gridOptions.value,
    gridEvents: gridEvents.value,
  });
  return { Grid, gridApi };
});
// 加载 schema
const loadSchema = async () => {
  if (!props.tableName) return;
  tableNotExist.value = false;
  try {
    await schemaStore.requestData(props.tableName);
  } catch {
    tableNotExist.value = true;
  }
};

watch(
  () => props.tableName,
  () => loadSchema(),
  { immediate: true },
);
onMounted(() => loadSchema());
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
      :is="gridObj?.Grid"
      v-else
      :show-search-form="formOptions?.schema?.length !== 0"
    >
      <template #toolbar-actions>
        <div
          class="flex items-center justify-center rounded-md border border-orange-200 bg-orange-50 px-4 py-1 text-sm text-orange-500 dark:border-orange-800/30 dark:bg-orange-900/20 dark:text-orange-400"
        >
          <Icon icon="ant-design:info-circle-outlined" class="mr-1 text-base" />
          双击表格行可查看详情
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
