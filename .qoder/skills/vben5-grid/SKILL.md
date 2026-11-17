---
name: vben5-grid
description: Vben5表格组件使用指南（基于VXE Table），包括useVbenVxeGrid创建表格、搜索表单集成、工具栏自定义、分页排序等。当需要配置表格、自定义列、设置搜索表单或实现分页时使用此技能。
---

# Vben5 表格使用技能

本文档提供 Vben5 框架表格组件（基于 VXE Table）的完整使用指南，包括表格配置、搜索表单、工具栏、分页等。

新页面优先使用 `toolbar-actions` / `toolbar-tools` 插槽；仅定义自命名的 toolbar-buttons 不会触发包装组件的工具栏显示条件。现有页面的自定义插槽组合不要只复制一半，判据见 `packages/effects/plugins/src/vxe-table/use-vxe-grid.vue` 的 showToolbar。组件扩展属性与原生 VxeGridProps 不完全相同，必须用当前导出类型检查，不用类型断言绕过。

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

| 属性           | 类型             | 默认值 | 说明                   |
| -------------- | ---------------- | ------ | ---------------------- |
| gridOptions    | VxeGridProps     | {}     | VXE Table 配置         |
| gridEvents     | VxeGridListeners | {}     | VXE Table 事件         |
| formOptions    | VbenFormProps    | -      | 搜索表单配置           |
| showSearchForm | boolean          | true   | 是否显示搜索表单       |
| tableTitle     | string           | -      | 表格标题               |
| tableTitleHelp | string           | -      | 标题帮助               |
| gridClass      | string           | -      | 表格 class             |
| separator      | boolean          | -      | 搜索表单与表格的分隔条 |

### gridOptions 核心配置

```typescript
const gridOptions: VxeGridProps = {
  // 工具栏配置
  toolbarConfig: {
    refresh: true, // 刷新按钮
    print: false, // 打印按钮
    export: false, // 导出按钮
    custom: true, // 自定义列按钮
    zoom: true, // 最大化按钮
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
    highlight: true, // 选中行高亮
    checkField: 'id', // 选中字段
  },

  // 排序配置
  sortConfig: {
    trigger: 'cell', // 点击单元格排序
    remote: true, // 远程排序
  },

  // 分页配置
  pagerConfig: {
    enabled: true, // 启用分页
    pageSize: 10, // 每页条数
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
    sortable: true, // 可排序
  },

  // 带字典渲染的列
  {
    field: 'status',
    title: '状态',
    minWidth: 100,
    cellRender: {
      name: 'ApiDict', // 使用字典组件
      props: {
        code: 'yes_no', // 字典code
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
];
```

### 列常用属性

| 属性       | 类型     | 说明                        |
| ---------- | -------- | --------------------------- |
| field      | string   | 字段名                      |
| title      | string   | 列标题                      |
| width      | number   | 列宽                        |
| minWidth   | number   | 最小列宽                    |
| fixed      | string   | 固定列：left/right          |
| sortable   | boolean  | 是否可排序                  |
| visible    | boolean  | 是否可见                    |
| align      | string   | 对齐方式：left/center/right |
| cellRender | object   | 单元格渲染组件              |
| slots      | object   | 插槽配置                    |
| treeNode   | boolean  | 是否树节点                  |
| formatter  | Function | 格式化函数                  |

### cellRender 组件

Vben5 提供了多种单元格渲染组件：

**ApiDict - 字典组件（推荐）**：

```typescript
{
  field: 'status',
  title: '状态',
  cellRender: {
    name: 'ApiDict',
    props: {
      code: 'yes_no',  // 字典code，从系统字典管理获取
    },
  },
}
```

**字典组件优势**：

- ✅ 动态加载字典数据
- ✅ 统一管理，易于维护
- ✅ 支持多语言
- ✅ 修改字典无需改代码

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

**推荐使用 TableAction 组件**：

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
  <TableAction
    :actions="[
      {
        label: '编辑',
        type: 'link',
        size: 'small',
        icon: 'ant-design:edit-outlined',
        auth: ['admin', 'sys:user:update'],
        onClick: () => handleEdit(row),
      },
      {
        label: '删除',
        type: 'link',
        size: 'small',
        danger: true,
        icon: 'ant-design:delete-outlined',
        auth: ['admin', 'sys:user:remove'],
        popConfirm: {
          title: '确定删除吗？',
          confirm: () => handleDelete(row),
        },
      },
    ]"
  />
</template>

<script lang="ts" setup>
import { TableAction } from '#/components/table-action';
</script>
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
      fieldName: 'm_IN_status', // 使用 m_IN_ 支持多选
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        mode: 'multiple', // 开启多选模式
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
| --- | --- | --- | --- |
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

**推荐使用 TableAction 组件**：

```vue
<template #toolbar-buttons>
  <TableAction
    :actions="[
      {
        label: '新增',
        type: 'primary',
        icon: 'ant-design:plus-outlined',
        auth: ['admin', 'sys:user:save'],
        onClick: handleAdd,
      },
    ]"
    :drop-down-actions="[
      {
        label: '删除',
        icon: 'ant-design:delete-outlined',
        ifShow: hasTopTableDropDownActions,
        auth: ['admin', 'sys:user:remove'],
        popConfirm: {
          title: '确定删除吗？',
          confirm: handleBatchDelete,
        },
      },
    ]"
  />
</template>

<script lang="ts" setup>
import { TableAction } from '#/components/table-action';

const hasTopTableDropDownActions = ref(false);

const gridEvents: VxeGridListeners<any> = {
  checkboxChange() {
    const records = gridApi.grid.getCheckboxRecords();
    hasTopTableDropDownActions.value = records.length > 0;
  },
  checkboxAll() {
    const records = gridApi.grid.getCheckboxRecords();
    hasTopTableDropDownActions.value = records.length > 0;
  },
};
</script>
```

**TableAction 属性说明**：

| 属性            | 类型         | 说明                                |
| --------------- | ------------ | ----------------------------------- |
| actions         | ActionItem[] | 主按钮列表                          |
| dropDownActions | ActionItem[] | 下拉菜单按钮列表                    |
| divider         | boolean      | 下拉菜单是否显示分隔线（默认 true） |
| useVbenConfirm  | boolean      | 是否使用 Vben 确认框（默认 true）   |
| spaceProps      | object       | Space 组件属性                      |

**ActionItem 配置**：

```typescript
interface ActionItem extends ButtonProps {
  label: string; // 按钮文本
  type?: 'primary' | 'link' | 'default' | 'dashed' | 'text';
  icon?: string; // 图标，如 'ant-design:plus-outlined'
  size?: 'small' | 'middle' | 'large';
  auth?: string[]; // 权限码，如 ['admin', 'sys:user:save']
  onClick?: () => void; // 点击事件
  ifShow?: boolean | Function; // 是否显示
  danger?: boolean; // 危险按钮（红色）
  disabled?: boolean; // 禁用
  popConfirm?: {
    // 气泡确认框
    title: string; // 确认标题
    confirm: () => void; // 确认回调
    cancel?: () => void; // 取消回调
    okText?: string; // 确认按钮文本
    cancelText?: string; // 取消按钮文本
    icon?: string; // 图标
  };
  tooltip?: string | TooltipProps; // 提示文本
  confirm?: AlertProps; // Vben 确认框配置
}
```

**TableAction 使用场景**：

1. **工具栏按钮**：

   ```vue
   <template #toolbar-buttons>
     <TableAction
       :actions="[{ label: '新增', type: 'primary', onClick: handleAdd }]"
       :drop-down-actions="[
         { label: '批量删除', danger: true, popConfirm: {...} }
       ]"
     />
   </template>
   ```

2. **行操作按钮**：

   ```vue
   <template #ACTION="{ row }">
     <TableAction
       :actions="[
         { label: '编辑', type: 'link', size: 'small', onClick: () => handleEdit(row) },
         { label: '删除', type: 'link', size: 'small', danger: true, popConfirm: {...} },
       ]"
     />
   </template>
   ```

3. **权限控制**：

   ```typescript
   {
     label: '删除',
     auth: ['admin', 'sys:user:remove'],  // 有权限才显示
     popConfirm: {...}
   }
   ```

4. **条件显示**：

   ```typescript
   {
     label: '批量删除',
     ifShow: hasSelection,  // 根据条件显示
     onClick: handleBatchDelete
   }
   ```

5. **气泡确认框**：
   ```typescript
   {
     label: '删除',
     popConfirm: {
       title: '确定删除吗？',
       confirm: () => handleDelete(row),
     }
   }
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

### 场曷1：远程数据请求（标准 CRUD 表格）

这是最常用的场景，参考 `sys/user/index.vue`：

```typescript
import type { VxeGridProps } from '@vben/plugins/vxe-table';
import type { VbenFormProps } from '#/adapter/form';

import { Page } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { sysUserPage, sysUserRemove } from '#/api/sys/user';
import { TableAction } from '#/components/table-action';
import { gridRefreshRemove } from '#/util/tool';

// 搜索表单配置
const formOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_userName', // ✅ 驼峰命名
      label: '用户名',
      componentProps: {
        placeholder: '请输入用户名',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_realName',
      label: '姓名',
      componentProps: {
        placeholder: '请输入姓名',
        allowClear: true,
      },
    },
  ],
  collapsed: true,
};

// 表格配置
const gridOptions: VxeGridProps<any> = {
  // ✅ 使用 <any> 泛型
  columns: [
    { type: 'checkbox', width: 60, fixed: 'left' },
    { field: 'userName', title: '用户名', minWidth: 120 },
    { field: 'realName', title: '姓名', minWidth: 120 },
    { field: 'mobilePhone', title: '手机号', minWidth: 130 },
    {
      field: 'isLocked',
      title: '是否锁定',
      width: 100,
      cellRender: {
        name: 'ApiDict', // ✅ 使用字典组件
        props: {
          code: 'yes_no',
        },
      },
    },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
  border: false,
  height: 'auto',
  keepSource: true,
  pagerConfig: {}, // 启用远程分页
  toolbarConfig: {
    refresh: true,
    zoom: true,
    slots: {
      buttons: 'toolbar-buttons',
    },
  },
  // 远程数据请求
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        // ✅ 直接从参数获取表单值
        return await sysUserPage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues, // ✅ 展开搜索条件
        });
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

// 删除用户
const handleDelete = (row: any) => {
  let ids: any[] = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item: any) => item.id);
  }
  sysUserRemove({ ids }).then(() => {
    message.success('删除成功');
    gridRefreshRemove(gridApi, ids);
  });
};
```

**模板使用**：

```vue
<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: '新增用户',
              type: 'primary',
              icon: 'ant-design:plus-outlined',
            },
          ]"
          :drop-down-actions="[
            {
              label: '批量删除',
              icon: 'ant-design:delete-outlined',
              danger: true,
              popConfirm: {
                title: '确定删除选中的用户吗？',
                confirm: () => handleDelete(null),
              },
            },
          ]"
        />
      </template>

      <template #ACTION="{ row }">
        <TableAction
          :actions="[
            {
              label: '编辑',
              type: 'link',
              size: 'small',
            },
            {
              label: '删除',
              type: 'link',
              size: 'small',
              danger: true,
              popConfirm: {
                title: '确定删除吗？',
                confirm: () => handleDelete(row),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
```

**关键点**：

1. **proxyConfig.ajax.query**：接收两个参数 `({ page }, formValues)`
2. **formValues**：自动包含搜索表单的值，无需手动获取
3. **分页参数映射**：
   - `page.currentPage` → `pageNum`
   - `page.pageSize` → `pageSize`
4. **后端返回格式**：`{ rows: [...], recordCount: 100 }`（requestClient 已解包）
5. **类型定义**：使用 `VxeGridProps<any>` 泛型

### 场曷2：树形表格（id、parentId 转换）

后端返回扁平数据（id、parentId），前端自动转换为树形结构。参考菜单列表：

```typescript
import type { VxeGridProps } from '@vben/plugins/vxe-table';

import { Page } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { sysMenuList, sysMenuRemove } from '#/api/sys/menu';
import { TableAction } from '#/components/table-action';

const gridOptions: VxeGridProps<any> = {
  columns: [
    {
      field: 'name',
      title: '菜单名称',
      minWidth: 200,
      treeNode: true, // ✅ 树节点列
      align: 'left',
    },
    { field: 'path', title: '路由地址', minWidth: 150 },
    {
      field: 'type',
      title: '菜单类型',
      width: 100,
      cellRender: {
        name: 'ApiDict', // ✅ 使用字典
        props: {
          code: 'menu_type',
        },
      },
    },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
  border: false,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    enabled: false, // ✅ 树形表格不需要分页
  },
  toolbarConfig: {
    refresh: true,
    zoom: true,
    slots: {
      buttons: 'toolbar-buttons',
    },
  },
  // 树形配置 - 转换扁平数据
  treeConfig: {
    transform: true, // ✅ 启用数据转换
    rowField: 'id', // ID 字段
    parentField: 'parentId', // 父级 ID 字段
    childrenField: 'children',
  },
  // 数据请求
  proxyConfig: {
    ajax: {
      query: async () => {
        // 返回扁平数据：[{id: 1, parentId: 0, name: '系统管理'}, {id: 2, parentId: 1, name: '用户管理'}]
        return await sysMenuList({});
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });

const handleDelete = (row: any) => {
  sysMenuRemove({ id: row.id }).then(() => {
    message.success('删除成功');
    gridApi.query();
  });
};
```

**关键点**：

1. **treeConfig.transform: true**：前端将扁平数据转换为树形
2. **rowField / parentField**：指定 ID 和父级 ID 字段
3. **treeNode: true**：标记树节点列，显示展开/折叠图标
4. **pagerConfig.enabled: false**：树形表格通常不需要分页
5. **后端返回格式**：`[{id, parentId, ...}]` 扁平数组

---

### 场曷3：树形表格（直接使用 children）

后端直接返回树形数据（包含 children 数组）。参考菜单树：

```typescript
import type { VxeGridProps } from '@vben/plugins/vxe-table';

import { Page } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { sysMenuTree, sysMenuRemove } from '#/api/sys/menu';
import { TableAction } from '#/components/table-action';

const gridOptions: VxeGridProps<any> = {
  columns: [
    {
      field: 'name',
      title: '菜单名称',
      minWidth: 200,
      treeNode: true,
      align: 'left',
    },
    { field: 'path', title: '路由地址', minWidth: 150 },
    {
      field: 'type',
      title: '菜单类型',
      width: 100,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'menu_type',
        },
      },
    },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
  border: false,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    enabled: false,
  },
  toolbarConfig: {
    refresh: true,
    zoom: true,
    slots: {
      buttons: 'toolbar-buttons',
    },
  },
  // 树形配置 - 直接使用 children
  treeConfig: {
    transform: false, // ✅ 不转换，直接使用 children
    rowField: 'id',
    parentField: 'parentId',
    childrenField: 'children',
  },
  // 数据请求
  proxyConfig: {
    ajax: {
      query: async () => {
        // 返回树形数据：[{id: 1, name: '系统管理', children: [{id: 2, name: '用户管理'}]}]
        return await sysMenuTree({});
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });
```

**关键点**：

1. **treeConfig.transform: false**：后端已返回树形结构
2. **childrenField: 'children'**：指定子节点字段
3. **后端返回格式**：`[{id, name, children: [...]}]` 嵌套数组
4. **适用场景**：后端已经处理好树形结构

**树形数据对比**：

| 方式             | transform | 后端返回               | 前端处理 |
| ---------------- | --------- | ---------------------- | -------- |
| **id、parentId** | `true`    | `[{id, parentId}]`     | 自动转换 |
| **children**     | `false`   | `[{id, children: []}]` | 直接使用 |

---

### 场曷4：前端分页（展开行）

一次性加载所有数据，前端分页处理。参考字典枚举列表：

```typescript
import type { VxeGridProps } from '@vben/plugins/vxe-table';

import { ref, onMounted } from 'vue';

import { Page } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { enumDictList } from '#/api/sys/dict';

// 存储所有数据
const dictData = ref<any[]>([]);

const gridOptions: VxeGridProps<any> = {
  columns: [
    { type: 'expand', width: 60, slots: { content: 'expandedRowRender' } }, // ✅ 展开列
    {
      field: 'name',
      title: '字典名称',
      minWidth: 150,
      align: 'left',
    },
  ],
  data: [], // ✅ 初始为空
  border: false,
  height: 'auto',
  pagerConfig: {
    pageSize: 10, // 每页10条
  },
  toolbarConfig: {
    refresh: true,
    zoom: true,
  },
  // 前端分页处理
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        const { currentPage, pageSize } = page;
        // ✅ 手动切片实现分页
        return {
          recordCount: dictData.value.length,
          totalPage: Math.ceil(dictData.value.length / pageSize),
          rows: dictData.value.slice(
            (currentPage - 1) * pageSize,
            currentPage * pageSize,
          ),
        };
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });

// 加载数据
onMounted(async () => {
  const data = await enumDictList({});
  dictData.value = data || [];
  gridApi.reload(); // ✅ 触发分页查询
});
```

**模板使用展开行**：

```vue
<template>
  <Page auto-content-height>
    <Grid>
      <template #expandedRowRender="{ row }">
        <div class="pl-10">
          <div v-for="item in row.items" :key="item.dictItemKey" class="py-1">
            <span class="mr-4">{{ item.name }}</span>
            <span class="mr-4">{{ item.dictItemKey }}</span>
            <span v-if="item.dictItemKey !== item.dictItemValue">
              {{ item.dictItemValue }}
            </span>
          </div>
        </div>
      </template>
    </Grid>
  </Page>
</template>
```

**关键点**：

1. **proxyConfig.ajax.query**：手动实现分页逻辑
2. **返回格式**：`{ recordCount, totalPage, rows }`
3. **gridApi.reload()**：加载数据后调用，触发分页查询
4. **type: 'expand'**：展开行，显示子数据
5. **适用场景**：数据量小（< 1000条），需要展开查看详情

### 场景3：树形表格

```typescript
const gridOptions: VxeGridProps<TreeData> = {
  // ... 其他配置
  columns: [
    { type: 'checkbox', width: 60 },
    {
      field: 'name',
      title: '名称',
      minWidth: 200,
      treeNode: true, // 树节点
      align: 'left',
    },
    // ... 其他列
  ],
  treeConfig: {
    transform: false, // 是否转换数据
    rowField: 'id', // 行 ID 字段
    parentField: 'parentId', // 父级 ID 字段
    childrenField: 'children', // 子节点字段
  },
};
```

### 场曷5：静态数据表格（简单列表）

```typescript
const gridOptions: VxeGridProps<any> = {
  data: [
    { id: 1, name: '张三', age: 25 },
    { id: 2, name: '李四', age: 30 },
  ],
  columns: [
    { field: 'id', title: 'ID', width: 80 },
    { field: 'name', title: '姓名', minWidth: 120 },
  ],
  border: false,
  height: 'auto',
  pagerConfig: {
    enabled: false,
  },
};

const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });
```

**适用场景**：数据量极小（< 50条），不需要分页、搜索

---

### 场曷6：可编辑表格

```typescript
const gridOptions: VxeGridProps<any> = {
  editConfig: {
    trigger: 'click', // 触发方式：click/dblclick
    mode: 'cell', // 编辑模式：cell/row
    showStatus: true, // 显示编辑状态
  },
  columns: [
    {
      field: 'name',
      title: '姓名',
      minWidth: 120,
      editRender: { name: 'input' },
    },
    {
      field: 'age',
      title: '年龄',
      minWidth: 100,
      editRender: { name: 'input' },
    },
  ],
};
```

---

### 场曷7：远程排序

```typescript
const gridOptions: VxeGridProps = {
  sortConfig: {
    trigger: 'cell',
    remote: true, // 远程排序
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

### 类型定义规范

**正确导入**：

```typescript
import type { VxeGridProps } from '@vben/plugins/vxe-table';
import type { VbenFormProps } from '#/adapter/form';
```

**错误导入**：

```typescript
// ❌ 错误：不要从 #/adapter/vxe-table 导入类型
import type { VxeGridProps } from '#/adapter/vxe-table';
```

**使用泛型**：

```typescript
// ✅ 正确：使用 <any> 泛型
const gridOptions: VxeGridProps<any> = {
  columns: [...],
};

// ❌ 错误：不使用泛型可能导致类型推断问题
const gridOptions: VxeGridProps = {
  columns: [...],
};
```

### 类型推断问题

使用 `VxeGridProps<any>` 后，通常不需要 `@ts-expect-error` 注释。

但如果遇到类型推断错误，可以添加：

```typescript
// @ts-expect-error - VxeGridProps 类型推断问题
const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
```

这是已知问题，不影响功能使用。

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

#### 远程分页

1. **proxyConfig.ajax.query 参数**：
   - 第一个参数：`{ page, sort }` 包含分页和排序信息
   - 第二个参数：`formValues` 自动包含搜索表单的值

2. **分页参数映射**：
   - `page.currentPage` → `pageNum`
   - `page.pageSize` → `pageSize`

3. **后端返回格式**：

   ```typescript
   {
     rows: [...],         // 当前页数据
     recordCount: 100     // 总记录数
   }
   ```

4. **正确用法**：

   ```typescript
   // ✅ 正确：直接从参数获取 formValues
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
   }
   ```

5. **不推荐用法**：
   ```typescript
   // ❌ 不推荐：手动获取表单值（复杂）
   proxyConfig: {
     ajax: {
       query: async ({ page }) => {
         return await gridApi.formApi.getValues().then(async (values) => {
           return await api({
             pageNum: page.currentPage,
             pageSize: page.pageSize,
             ...values,
           });
         });
       },
     },
   }
   ```

#### 前端分页

1. **手动实现分页逻辑**：

   ```typescript
   proxyConfig: {
     ajax: {
       query: async ({ page }) => {
         const { currentPage, pageSize } = page;
         return {
           recordCount: allData.value.length,
           totalPage: Math.ceil(allData.value.length / pageSize),
           rows: allData.value.slice(
             (currentPage - 1) * pageSize,
             currentPage * pageSize,
           ),
         };
       },
     },
   }
   ```

2. **返回格式**：

   ```typescript
   {
     recordCount: 100,   // 总记录数
     totalPage: 10,      // 总页数
     rows: [...]         // 当前页数据
   }
   ```

3. **加载数据后调用 reload**：
   ```typescript
   onMounted(async () => {
     const data = await api({});
     allData.value = data || [];
     gridApi.reload(); // ✅ 触发分页查询
   });
   ```

#### 排序参数

- `sort.field` → 排序字段
- `sort.order` → 排序方式（asc/desc）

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
