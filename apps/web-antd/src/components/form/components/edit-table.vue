<script setup lang="ts">
import { computed, h } from 'vue';

import {
  Button,
  DatePicker,
  Input,
  InputNumber,
  Select,
  Switch,
  Table,
} from 'ant-design-vue';

import { Icon } from '#/components/icon';
import { $t } from '#/locales';

import ApiDict from './api-dict.vue';
import ApiSelect from './api-select.vue';
import ApiTreeSelect from './api-tree-select.vue';

interface ColumnDef {
  field?: string;
  dataIndex?: string;
  title?: string;
  label?: string;
  value?: string;
  component?: string;
  componentProps?: Record<string, any>;
  required?: boolean;
  width?: number | string;
}

const props = withDefaults(
  defineProps<{
    addText?: string;
    columns?: ColumnDef[];
    maxRows?: number;
    minRows?: number;
    showIndex?: boolean;
    value?: Record<string, any>[];
  }>(),
  {
    addText: () => $t('component.editTable.addRow'),
    columns: () => [],
    maxRows: 20,
    minRows: 0,
    showIndex: true,
    value: () => [],
  },
);

const emit = defineEmits<{
  'update:value': [val: Record<string, any>[]];
}>();

// 支持三种格式：{ field, title } | { dataIndex, title } | { label, value }
const resolveColumn = (col: ColumnDef) => ({
  field: col.field || (col as any).dataIndex || col.value || '',
  title: col.title || col.label || '',
  component: col.component,
  componentProps: col.componentProps,
  required: col.required,
  width: col.width,
});

// 处理 columns：支持 JSON 字符串（如 form-designer Textarea 输入）
const columnsData = computed((): ColumnDef[] => {
  const cols = props.columns;
  if (!cols || cols.length === 0) return [];
  if (typeof cols === 'string') {
    try {
      return JSON.parse(cols);
    } catch {
      return [];
    }
  }
  return cols;
});

const list = computed({
  get() {
    return props.value || [];
  },
  set(val) {
    emit('update:value', val);
  },
});

// 组件名 → 组件映射
const componentMap: Record<string, any> = {
  ApiDict,
  ApiSelect,
  ApiTreeSelect,
  DatePicker,
  Input,
  InputNumber,
  Select,
  Switch,
};

function resolveComponent(name: string | undefined) {
  if (!name) return Input;
  // TextArea 是 Input 的变体
  if (name === 'Textarea') return Input;
  return componentMap[name] || Input;
}

// 获取 Placeholder
function getPlaceholder(col: ReturnType<typeof resolveColumn>) {
  return (
    col.componentProps?.placeholder ||
    $t('common.pleaseInput', { field: col.title })
  );
}

// 添加行
function addRow() {
  if (list.value.length >= props.maxRows) return;
  const newRow: Record<string, any> = {};
  columnsData.value.forEach((col) => {
    const c = resolveColumn(col);
    newRow[c.field] = undefined;
  });
  emit('update:value', [...list.value, newRow]);
}

// 删除行
function removeRow(index: number) {
  const next = [...list.value];
  next.splice(index, 1);
  emit('update:value', next);
}

// 更新值
function updateCell(index: number, field: string, val: any) {
  const next = [...list.value];
  next[index] = { ...next[index], [field]: val };
  emit('update:value', next);
}

// 表格列定义
const tableColumns = computed(() => {
  const cols: any[] = [];

  if (props.showIndex) {
    cols.push({
      align: 'center',
      dataIndex: '__index',
      key: '__index',
      title: '#',
      width: 50,
      customRender: ({ index }: any) => index + 1,
    });
  }

  columnsData.value.forEach((col) => {
    const c = resolveColumn(col);
    cols.push({
      dataIndex: c.field,
      key: c.field,
      title: c.title,
      width: c.width,
      customRender: ({ record, index }: any) => {
        const Comp = resolveComponent(c.component);
        const isTextArea = c.component === 'Textarea';
        const bindProps: Record<string, any> = {
          ...c.componentProps,
          value: record[c.field],
          placeholder: getPlaceholder(c),
          'onUpdate:value': (val: any) => updateCell(index, c.field, val),
          style: 'width: 100%;',
        };
        if (isTextArea) {
          bindProps.type = 'textarea';
        }
        if (col.component === 'InputNumber') {
          delete bindProps.placeholder;
        }
        return h(Comp, bindProps);
      },
    });
  });

  // 操作列
  cols.push({
    align: 'center',
    dataIndex: '__action',
    key: '__action',
    title: $t('common.operation'),
    width: 70,
    customRender: ({ index }: any) =>
      h(
        Button,
        {
          danger: true,
          disabled: list.value.length <= props.minRows,
          type: 'text',
          onClick: () => removeRow(index),
        },
        () => h(Icon, { icon: 'ant-design:delete-outlined' }),
      ),
  });

  return cols;
});

// 添加按钮是否禁用
const addDisabled = computed(() => list.value.length >= props.maxRows);
</script>

<template>
  <div class="edit-table">
    <Table
      :columns="tableColumns"
      :data-source="list"
      :pagination="false"
      size="small"
      bordered
      row-key="__index"
    />
    <Button
      type="dashed"
      block
      :disabled="addDisabled"
      @click="addRow"
      class="mt-2"
    >
      <Icon icon="ant-design:plus-outlined" />
      {{ addText }}
    </Button>
  </div>
</template>
