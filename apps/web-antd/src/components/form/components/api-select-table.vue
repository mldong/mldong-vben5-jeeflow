<script setup lang="ts">
import type { ApiSelectTableColumn, ApiSelectTableProps } from '../types';

import { computed, nextTick, ref, toRaw, watch } from 'vue';

import { useVbenDrawer, useVbenModal } from '@vben/common-ui';

import { Button, Input } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { Icon } from '#/components/icon';
import { $t } from '#/locales';
import { createApiFunction } from '#/util/tool';

const props = withDefaults(defineProps<ApiSelectTableProps>(), {
  api: '',
  columns: () => [],
  labelField: 'name',
  modalType: 'modal',
  multiple: false,
  params: () => ({}),
  placeholder: '',
  searchKeys: () => [],
  showSearch: true,
  value: undefined,
  valueField: 'id',
  width: 800,
});

const emit = defineEmits<{
  (e: 'update:value', value: any): void;
}>();

// 列转换：统一转为 VXE 格式 { field, title, width }
const resolveColumn = (col: ApiSelectTableColumn) => ({
  field: col.field || (col as any).dataIndex || col.value || '',
  title: col.title || col.label || '',
  width: col.width,
});

// 兼容 LabelValueEditor 保存的 JSON 字符串格式
const parseJsonArray = (val: any): any[] => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  }
  return [];
};

// 默认搜索字段配置（与 230.ApiSelectTable.ts 的 defaultValue 保持一致）
const DEFAULT_SEARCH_KEYS = [
  { label: $t('component.apiSelectTable.realName'), value: 'realName' },
  { label: $t('component.apiSelectTable.mobilePhone'), value: 'mobilePhone' },
];

const resolvedColumns = computed(() => parseJsonArray(props.columns));
const resolvedSearchKeys = computed(() => {
  const keys = parseJsonArray(props.searchKeys);
  return keys.length > 0 ? keys : DEFAULT_SEARCH_KEYS;
});

// 获取 labelField 对应的 label（用于外层 Input 的 placeholder）
const labelFieldLabel = computed(() => {
  const col = resolvedColumns.value.find(
    (c: any) => c.value === props.labelField || c.field === props.labelField,
  );
  return col?.label || props.labelField || $t('component.apiSelectTable.data');
});

const value = computed({
  get() {
    return props.value;
  },
  set(val) {
    emit('update:value', val);
  },
});

const selectedRowKeys = ref<any[]>([]);
const selectedRows = ref<any[]>([]);
const selectedLabels = ref<Record<string, string>>({});

// VXE 列配置
const makeColumns = computed(() => {
  const selCol = props.multiple
    ? { type: 'checkbox' as const, width: 60 }
    : { type: 'radio' as const, width: 60 };
  const dataCols = resolvedColumns.value.map((c) => {
    const col = resolveColumn(c);
    return { field: col.field, title: col.title, minWidth: col.width || 120 };
  });
  return [selCol, ...dataCols];
});

// 搜索表单 schema（响应式占位符）
const searchFormSchema = computed(() => [
  {
    component: 'Input',
    fieldName: 'keywords',
    hideLabel: true,
    componentProps: {
      placeholder:
        resolvedSearchKeys.value.length > 0
          ? $t('component.apiSelectTable.searchableTip', {
              keys: resolvedSearchKeys.value.map((s) => s.label).join('/'),
            })
          : $t('component.apiSelectTable.pleaseInputKeyword'),
      allowClear: true,
    },
  },
]);

// VXE Grid
const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    layout: 'inline',
    commonConfig: {
      formItemClass: 'col-span-1',
    },
    showCollapseButton: false,
    showDefaultActions: true,
    schema: searchFormSchema.value,
  },
  gridOptions: {
    columns: makeColumns.value,
    border: false,
    checkboxConfig: { highlight: true, trigger: 'row' },
    radioConfig: { highlight: true, trigger: 'row' },
    height: 400,
    keepSource: true,
    pagerConfig: {},
    toolbarConfig: { refresh: false, custom: false, zoom: false },
    proxyConfig: {
      ajax: {
        query: async ({ page }: any, formValues: any) => {
          if (!props.api) {
            return { rows: [], recordCount: 0 };
          }
          const apiFn = createApiFunction(props.api, 'post');
          const params: any = {
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...props.params,
          };
          if (formValues?.keywords && resolvedSearchKeys.value.length > 0) {
            params.keywords = formValues.keywords;
            params.searchKeys = resolvedSearchKeys.value
              .map((s: any) => s.value)
              .join(',');
          }
          const result = await apiFn(params);
          return result || { rows: [], recordCount: 0 };
        },
      },
    },
  },
  gridEvents: {
    checkboxChange() {
      const records = gridApi.grid.getCheckboxRecords() as any[];
      selectedRowKeys.value = records.map((r) => r[props.valueField]);
      selectedRows.value = records;
    },
    checkboxAll() {
      const records = gridApi.grid.getCheckboxRecords() as any[];
      selectedRowKeys.value = records.map((r) => r[props.valueField]);
      selectedRows.value = records;
    },
    radioChange() {
      const record = gridApi.grid.getRadioRecord() as any;
      if (record) {
        selectedRowKeys.value = [record[props.valueField]];
        selectedRows.value = [record];
      }
    },
  },
});

// 响应 props 变更：更新 Grid 列（columns / multiple 变化时）
watch(makeColumns, (newColumns) => {
  gridApi.setGridOptions({ columns: toRaw(newColumns) });
  // 如果 Grid 已挂载（弹窗已打开），立即刷新列
  if (gridApi.grid && typeof gridApi.grid.loadColumn === 'function') {
    gridApi.grid.loadColumn(newColumns);
  }
});

// 响应 searchKeys 变更：更新搜索表单 schema
// 使用 gridApi.setState 更新 formOptions 状态（gridApi.formApi 在 Grid 挂载前不可用）
watch(searchFormSchema, (newSchema) => {
  gridApi.setState({ formOptions: { schema: toRaw(newSchema) } });
});

// 确认选择
const handleConfirm = () => {
  value.value = props.multiple
    ? selectedRowKeys.value
    : (selectedRowKeys.value[0] ?? undefined);
  selectedRows.value.forEach((row: any) => {
    selectedLabels.value[row[props.valueField]] = row[props.labelField];
  });
  modalApi.close();
  drawerApi.close();
};

// 打开弹窗后加载数据
const loadGridData = async () => {
  // 重试等待 Grid 组件挂载和 init() 完成
  // onMounted 中 api.mount() 是同步的，但 init() 内部有 await nextTick()
  // 弹窗的 onOpenChange 可能和 Grid 的 onMounted 在同一轮 flush，
  // 需要用 nextTick 等待 Grid 生命周期完成
  for (let i = 0; i < 5; i++) {
    await nextTick();
    if (gridApi.grid && typeof gridApi.grid.loadColumn === 'function') {
      gridApi.setGridOptions({ columns: toRaw(makeColumns.value) });
      gridApi.grid.loadColumn(makeColumns.value);
      gridApi.query();
      return;
    }
  }
  console.warn(
    '[ApiSelectTable] loadGridData: grid not ready after max retries',
  );
};

// 打开弹窗
const handleOpen = () => {
  // 回显已选 key
  if (props.multiple && Array.isArray(value.value)) {
    selectedRowKeys.value = value.value.map((v: any) =>
      typeof v === 'object' ? (v as Record<string, any>)[props.valueField] : v,
    );
    selectedRows.value = [];
  } else if (value.value) {
    selectedRowKeys.value = [
      typeof value.value === 'object'
        ? (value.value as Record<string, any>)[props.valueField]
        : value.value,
    ];
    selectedRows.value = [];
  } else {
    selectedRowKeys.value = [];
    selectedRows.value = [];
  }
  if (props.modalType === 'drawer') {
    drawerApi.open();
  } else {
    modalApi.open();
  }
};

// 显示文本
const displayLabel = computed(() => {
  if (value.value === undefined || value.value === null || value.value === '') {
    return '';
  }
  if (props.multiple && Array.isArray(value.value)) {
    return value.value
      .map((v: any) => {
        const id = typeof v === 'object' ? (v as any)[props.valueField] : v;
        return selectedLabels.value[id] || (v as any)[props.labelField] || id;
      })
      .join(', ');
  }
  const v: any = value.value;
  if (typeof v === 'object') {
    return v[props.labelField] || v[props.valueField];
  }
  return selectedLabels.value[v] || v;
});

// Vben Modal
const [ModalWindow, modalApi] = useVbenModal({
  title: $t('component.apiSelectTable.title'),
  class: 'w-[800px]',
  closeOnClickModal: false,
  showCancelButton: true,
  showConfirmButton: true,
  onOpenChange(isOpen) {
    if (isOpen) {
      loadGridData();
    }
  },
  onConfirm: handleConfirm,
});

// Vben Drawer
const [DrawerWindow, drawerApi] = useVbenDrawer({
  title: $t('component.apiSelectTable.title'),
  class: 'w-[800px]',
  showCancelButton: true,
  showConfirmButton: true,
  onOpenChange(isOpen) {
    if (isOpen) {
      loadGridData();
    }
  },
  onConfirm: handleConfirm,
});
</script>

<template>
  <div class="api-select-table">
    <div class="flex w-full items-center gap-2">
      <Input
        :value="displayLabel"
        readonly
        :placeholder="
          props.placeholder ||
          $t('common.pleaseSelect', { field: labelFieldLabel })
        "
        class="flex-1"
      />
      <Button @click="handleOpen">
        <Icon icon="ant-design:search-outlined" />
      </Button>
      <Button
        v-if="value !== undefined && value !== ''"
        type="text"
        danger
        @click="value = undefined"
      >
        <Icon icon="ant-design:close-outlined" />
      </Button>
    </div>
    <!-- Modal -->
    <ModalWindow>
      <Grid v-if="showSearch" />
      <Grid v-else :show-search-form="false" />
    </ModalWindow>

    <!-- Drawer -->
    <DrawerWindow>
      <Grid v-if="showSearch" />
      <Grid v-else :show-search-form="false" />
    </DrawerWindow>
  </div>
</template>
