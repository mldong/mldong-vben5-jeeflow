# Vben5 表格使用技能

本文档提供 Vben5 框架表格组件（基于 VXE Table）的完整使用指南，包括表格配置、搜索表单、工具栏、分页等。

## 📋 目录

- [基础用法](#基础用法)
- [表格配置](#表格配置)
- [列配置](#列配置)
- [搜索表单](#搜索表单)
- [工具栏配置](#工具栏配置)
- [表格 API](#表格-api)
- [常用场景](#常用场景)
- [注意事项](#注意事项)

---

## 基础用法

### 使用 useVbenVxeGrid 钩子

```typescript
import { useVbenVxeGrid } from '#/adapter/vxe-table';

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {...},    // 搜索表单配置
  gridOptions: {...},    // 表格配置
  gridEvents: {...},     // 表格事件
});
```

**返回值**：
- `Grid`：表格组件，可在模板中使用
- `gridApi`：表格 API，用于程序化控制表格

### 在模板中使用

```vue
<template>
  <Page auto-content-height>
    <Grid />
  </Page>
</template>

<script setup lang="ts">
import { Page } from '@vben/common-ui';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { gridOptions, searchFormSchemas } from './schemas';

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: searchFormSchemas,
  gridOptions,
});
</script>
```

---

## 表格配置

### VxeGridProps 核心属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| gridOptions | VxeGridProps | {} | VXE Table 配置 |
| gridEvents | VxeGridListeners | {} | VXE Table 事件 |
| formOptions | VbenFormProps | - | 搜索表单配置 |
| showSearchForm | boolean | true | 是否显示搜索表单 |
| tableTitle | string | - | 表格标题 |
| tableTitleHelp | string | - | 标题帮助 |
| gridClass | string | - | 表格 class |
| separator | boolean | - | 搜索表单与表格的分隔条 |

### gridOptions 核心配置

```typescript
const gridOptions: VxeGridProps = {
  // 工具栏配置
  toolbarConfig: {
    refresh: true,      // 刷新按钮
    print: false,       // 打印按钮
    export: false,      // 导出按钮
    custom: true,       // 自定义列按钮
    zoom: true,         // 最大化按钮
    search: true,       // 搜索表单切换按钮
  },
  
  // 边框
  border: true,
  
  // 高度
  height: 'auto',
  
  // 保持源码
  keepSource: true,
  
  // 代理配置（数据请求）
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        return await api({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  
  // 列配置
  columns: [],
  
  // 复选框配置
  checkboxConfig: {
    highlight: true,    // 选中行高亮
    checkField: 'id',   // 选中字段
  },
  
  // 排序配置
  sortConfig: {
    trigger: 'cell',    // 点击单元格排序
    remote: true,       // 远程排序
  },
  
  // 分页配置
  pagerConfig: {
    enabled: true,      // 启用分页
    pageSize: 10,       // 每页条数
    pageSizes: [10, 20, 50, 100], // 每页条数选项
  },
};
```

---

## 列配置

### 基础列配置

```typescript
columns: [
  // 复选列
  { type: 'checkbox', width: 60, fixed: 'left' },
  
  // 序号列
  { type: 'seq', width: 60, title: '序号' },
  
  // 数据列
  {
    field: 'name',
    title: '姓名',
    minWidth: 120,
    sortable: true,     // 可排序
  },
  
  // 带组件渲染的列
  {
    field: 'status',
    title: '状态',
    minWidth: 100,
    cellRender: {
      name: 'CellTag',  // 使用标签组件
      props: {
        items: [
          { value: 1, label: '启用', color: 'green' },
          { value: 0, label: '禁用', color: 'red' },
        ],
      },
    },
  },
  
  // 操作列
  {
    width: 160,
    title: '操作',
    align: 'center',
    slots: { default: 'ACTION' }, // 使用插槽
    fixed: 'right',
  },
]
```

### 列常用属性

| 属性 | 类型 | 说明 |
|------|------|------|
| field | string | 字段名 |
| title | string | 列标题 |
| width | number | 列宽 |
| minWidth | number | 最小列宽 |
| fixed | string | 固定列：left/right |
| sortable | boolean | 是否可排序 |
| visible | boolean | 是否可见 |
| align | string | 对齐方式：left/center/right |
| cellRender | object | 单元格渲染组件 |
| slots | object | 插槽配置 |
| treeNode | boolean | 是否树节点 |
| formatter | Function | 格式化函数 |

### cellRender 组件

Vben5 提供了多种单元格渲染组件：

**CellTag - 标签显示**：
```typescript
{
  field: 'status',
  cellRender: {
    name: 'CellTag',
    props: {
      items: [
        { value: 1, label: '启用', color: 'green' },
        { value: 0, label: '禁用', color: 'red' },
      ],
    },
  },
}
```

**使用项目组件**：
```typescript
{
  field: 'gender',
  cellRender: {
    name: 'RadioGroup', // 使用项目中的回显组件
  },
}
```

### 自定义列插槽

```typescript
{
  width: 160,
  title: '操作',
  slots: { default: 'ACTION' },
}
```

在模板中使用：

```vue
<template #ACTION="{ row }">
  <a-button type="link" @click="handleEdit(row)">编辑</a-button>
  <a-button type="link" danger @click="handleDelete(row)">删除</a-button>
</template>
```

---

### 搜索表单

#### 配置搜索表单

```typescript
formOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_name',
      label: '姓名',
      componentProps: {
        placeholder: '请输入姓名',
        allowClear: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'm_IN_status',  // 使用 m_IN_ 支持多选
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        mode: 'multiple',  // 开启多选模式
        options: [
          { label: '启用', value: 1 },
          { label: '禁用', value: 0 },
        ],
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'm_BETWEEN_createTime',
      label: '创建时间',
      componentProps: {
        placeholder: ['开始日期', '结束日期'],
        allowClear: true,
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
      },
    },
  ],
};
```

**搜索字段命名规范**：

| 前缀 | 说明 | 示例 | 适用场景 |
|------|------|------|----------|
| `m_LIKE_` | 模糊搜索 | `m_LIKE_name` | 文本字段 |
| `m_EQ_` | 精确匹配 | `m_EQ_id` | 唯一值 |
| `m_IN_` | 包含匹配（多选） | `m_IN_status` | **枚举字段（推荐）** |
| `m_BETWEEN_` | 范围搜索 | `m_BETWEEN_createTime` | 日期、数字 |

#### ⚠️ 搜索表单注意事项

1. **不要配置 `formItemClass`**：
   - 搜索表单父容器有自己的布局方式
   - 配置了会导致布局错乱

2. **不要配置 `rules`**：
   - 搜索表单不需要表单验证

3. **推荐配置 `allowClear`**：
   - 方便用户清空搜索条件

4. **枚举字段使用 `m_IN_`**：
   - 使用 `m_IN_` 而不是 `m_EQ_`
   - 添加 `mode: 'multiple'` 支持多选
   - 用户体验更好，可以同时搜索多个值

---

## 工具栏配置

### toolbarConfig 配置

```typescript
toolbarConfig: {
  // 功能按钮
  refresh: true,      // 刷新
  print: false,       // 打印
  export: false,      // 导出
  custom: true,       // 自定义列
  zoom: true,         // 最大化
  
  // 搜索表单切换
  search: true,       // 显示搜索表单切换按钮
  
  // 自定义插槽
  slots: {
    buttons: 'toolbar-buttons',
  },
}
```

### 自定义工具栏按钮

```vue
<template #toolbar-buttons>
  <a-button type="primary" @click="handleAdd">
    <PlusOutlined /> 新增
  </a-button>
  <a-button danger :disabled="!hasSelection" @click="handleBatchDelete">
    <DeleteOutlined /> 批量删除
  </a-button>
</template>
```

---

## 表格 API

### 常用方法

```typescript
const [Grid, gridApi] = useVbenVxeGrid({...});

// 查询数据
gridApi.query();

// 重新加载数据
gridApi.reload();

// 获取选中行
const records = gridApi.grid.getCheckboxRecords();

// 清除选中
gridApi.grid.clearCheckboxRow();

// 获取表单 API
const formApi = gridApi.formApi;

// 获取表单值
const formValues = await formApi.getValues();

// 重置表单
formApi.resetForm();
```

### 查询数据

```typescript
// 方式1：自动查询（带分页和表单值）
gridApi.query();

// 方式2：带额外参数
gridApi.query({ extraParam: 'value' });

// 方式3：重新加载（回到第一页）
gridApi.reload();
```

### 监听选中行变化

```typescript
const hasSelection = ref(false);

const gridEvents: VxeGridListeners = {
  checkboxChange() {
    const records = gridApi.grid.getCheckboxRecords();
    hasSelection.value = records.length > 0;
  },
  checkboxAll() {
    const records = gridApi.grid.getCheckboxRecords();
    hasSelection.value = records.length > 0;
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions,
  gridEvents,
});
```

---

## 常用场景

### 场景1：基础 CRUD 表格

```typescript
const gridOptions: VxeGridProps = {
  toolbarConfig: {
    refresh: true,
    zoom: true,
    search: true,
  },
  border: false,
  height: 'auto',
  keepSource: true,
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        return await api.page({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  columns: [
    { type: 'checkbox', width: 60 },
    { field: 'name', title: '姓名', minWidth: 120 },
    { field: 'status', title: '状态', minWidth: 100 },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
  pagerConfig: {
    enabled: true,
  },
};
```

### 场景2：树形表格

```typescript
const gridOptions: VxeGridProps<TreeData> = {
  // ... 其他配置
  columns: [
    { type: 'checkbox', width: 60 },
    {
      field: 'name',
      title: '名称',
      minWidth: 200,
      treeNode: true,    // 树节点
      align: 'left',
    },
    // ... 其他列
  ],
  treeConfig: {
    transform: false,    // 是否转换数据
    rowField: 'id',      // 行 ID 字段
    parentField: 'parentId', // 父级 ID 字段
    childrenField: 'children', // 子节点字段
  },
};
```

### 场景3：可编辑表格

```typescript
const gridOptions: VxeGridProps = {
  // ... 其他配置
  editConfig: {
    trigger: 'click',   // 触发方式：click/dblclick
    mode: 'cell',       // 编辑模式：cell/row
    showStatus: true,   // 显示编辑状态
  },
  columns: [
    { field: 'name', title: '姓名', minWidth: 120, editRender: { name: 'input' } },
    { field: 'age', title: '年龄', minWidth: 100, editRender: { name: 'input' } },
  ],
};
```

### 场景4：远程排序

```typescript
const gridOptions: VxeGridProps = {
  sortConfig: {
    trigger: 'cell',
    remote: true,       // 远程排序
  },
  columns: [
    { field: 'name', title: '姓名', minWidth: 120, sortable: true },
    { field: 'createTime', title: '创建时间', minWidth: 160, sortable: true },
  ],
  proxyConfig: {
    ajax: {
      query: async ({ page, sort }, formValues) => {
        return await api.page({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
          sortField: sort?.field,
          sortOrder: sort?.order,
        });
      },
    },
  },
};
```

---

## 注意事项

### 布局相关

1. **表格高度**：
   - 推荐：`height: 'auto'`
   - 配合 `<Page auto-content-height>` 自动计算高度

2. **固定列**：
   - 复选列：`fixed: 'left'`
   - 操作列：`fixed: 'right'`

3. **列宽设置**：
   - 使用 `minWidth` 而非 `width`，更灵活
   - 操作列使用固定 `width: 160`

### 搜索表单

1. ❌ **不要配置 `formItemClass`**
2. ❌ **不要配置 `rules`**
3. ✅ **推荐配置 `allowClear: true`**
4. ✅ **搜索字段命名规范**：
   - 模糊搜索：`m_LIKE_字段名`
   - 精确匹配：`m_EQ_字段名`
   - 范围搜索：`m_BETWEEN_字段名`

### 数据请求

1. **分页参数映射**：
   - `page.currentPage` → `pageNum`
   - `page.pageSize` → `pageSize`

2. **排序参数**：
   - `sort.field` → 排序字段
   - `sort.order` → 排序方式（asc/desc）

3. **表单值合并**：
   - 使用 `...formValues` 展开表单值

### 性能优化

1. **keepSource: true**：
   - 保留原始数据，便于编辑和重置

2. **border: false**：
   - 无边框样式更现代

3. **checkboxConfig.highlight**：
   - 选中行高亮，提升用户体验

---

## 附录：常用工具方法

### 表格操作

```typescript
import { gridRefreshRemove } from '#/util/tool';

// 刷新并清除选中
gridRefreshRemove(gridApi);
```

### 表单操作

```typescript
// 表单提交后刷新表格
formApi.validate().then(async (result) => {
  if (result.valid) {
    const values = await formApi.getValues();
    await api.save(values);
    gridApi.query(); // 刷新表格
  }
});
```

---

> 💡 **提示**：本技能基于 Vben5 框架的 VXE Table 封装，更多配置可参考 `packages/effects/plugins/src/vxe-table` 目录和 VXE Table 官方文档。
