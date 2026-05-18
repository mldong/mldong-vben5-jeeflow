---
trigger: glob
glob: src/views/**/*.vue
---

# 页面开发规范

> 列表页、表单页、详情页的开发规范

## 📄 列表页（list.vue）

### 基本结构

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { Page } from '@vben/common-ui';
import { useVbenVxeGrid, useVbenForm } from '#/adapter/vxe-table';
import { message } from 'ant-design-vue';
import { TableAction } from '#/components/table-action';
import { sysRolePage, sysRoleSave, sysRoleUpdate, sysRoleRemove } from '#/api/sys/role';
import { formSchemas, gridSchemas, searchFormSchemas } from './schemas';

// 表单
const formOptions: VbenFormProps = {
  ...searchFormSchemas,
  collapsed: true,
};

// 表格
const gridOptions: VxeGridProps<any> = {
  ...gridSchemas,
  toolbarConfig: {
    ...gridSchemas.toolbarConfig,
    slots: {
      buttons: 'toolbar-buttons',
    },
  },
  border: false,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        return await sysRolePage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
};

const [SearchForm, formApi] = useVbenForm(formOptions);
const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });

// 新增
const handleAdd = () => {
  formRef.value.setData({ isUpdate: false });
  formRef.value.open();
};

// 编辑
const handleEdit = (record: any) => {
  formRef.value.setData({ isUpdate: true, record });
  formRef.value.open();
};

// 删除
const handleDelete = (record: any) => {
  sysRoleRemove({ id: record.id }).then(() => {
    message.success('删除成功');
    gridApi.query();
  });
};

// 批量删除
const handleBatchDelete = () => {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  const ids = rows.map((r: any) => r.id);
  sysRoleRemove({ ids }).then(() => {
    message.success('删除成功');
    gridApi.query();
  });
};
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: '新增',
              type: 'primary',
              icon: 'ant-design:plus-outlined',
              auth: ['admin', 'sys:role:save'],
              onClick: handleAdd,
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
              auth: ['admin', 'sys:role:update'],
              onClick: () => handleEdit(row),
            },
            {
              label: '删除',
              type: 'link',
              size: 'small',
              danger: true,
              auth: ['admin', 'sys:role:remove'],
              onClick: () => handleDelete(row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
```

## 📝 表单页（form.vue）

### 基本结构

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { useVbenModal } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/vxe-table';
import { message } from 'ant-design-vue';
import { sysRoleSave, sysRoleUpdate, sysRoleDetail } from '#/api/sys/role';
import { formSchemas } from './schemas';

const isUpdate = ref(false);
const record = ref();

const [Form, formApi] = useVbenForm({
  ...formSchemas,
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange(isOpen) {
    isUpdate.value = modalApi.getData()?.isUpdate ?? false;
    if (isOpen && isUpdate.value) {
      const data = modalApi.getData();
      record.value = data.record;
      sysRoleDetail({ id: record.value.id }).then((data) => {
        formApi.setValues(data);
      });
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        
        const submitApi = record.value?.id ? sysRoleUpdate : sysRoleSave;
        submitApi(values).then(() => {
          message.success('保存成功');
          modalApi.close();
        });
      }
    });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal :title="isUpdate ? '编辑角色' : '新增角色'">
    <Form />
  </Modal>
</template>
```

## 👁️ 详情页（detail.vue）

### 基本结构

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { useVbenDrawer } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/vxe-table';
import { sysRoleDetail } from '#/api/sys/role';
import { detailSchemas } from './schemas';

const record = ref();

const [View, viewApi] = useVbenForm({
  ...detailSchemas,
  showDefaultActions: false,
  layout: 'horizontal',
  wrapperClass: 'grid-cols-1',
});

const [Drawer, DrawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
    if (isOpen && record.value?.id) {
      sysRoleDetail({ id: record.value.id }).then((data) => {
        viewApi.setValues(data);
      });
    }
  },
});

defineExpose(DrawerApi);
</script>

<template>
  <Drawer title="角色详情">
    <View />
  </Drawer>
</template>
```

## 📊 Schema 文件组织

### 目录结构

```
src/views/sys/role/
├── index.vue
├── list.vue
├── form.vue
├── detail.vue
└── schemas/
    ├── index.ts           # 导出所有 schemas
    ├── search-form.ts     # 搜索表单
    ├── form.ts            # 新增/编辑表单
    ├── detail.ts          # 详情页
    └── grid.ts            # 表格列
```

### schemas/index.ts

```typescript
export * from './search-form';
export * from './form';
export * from './detail';
export * from './grid';
```

## 🎯 核心要点

### 列表页

- ✅ 使用 `useVbenVxeGrid` 和 `useVbenForm`
- ✅ 查询接口统一使用 `post<any>`
- ✅ 工具栏按钮使用 `TableAction`
- ✅ 行操作按钮使用 `TableAction`
- ✅ 权限控制使用 `auth` 属性

### 表单页

- ✅ 使用 `useVbenModal`
- ✅ 通过 `modalApi.getData()` 获取传递的数据
- ✅ 通过 `modalApi.setState()` 设置加载状态
- ✅ 通过 `modalApi.close()` 关闭弹窗
- ✅ 使用 `defineExpose(modalApi)` 暴露 API

### 详情页

- ✅ 使用 `useVbenDrawer`
- ✅ 通过 `DrawerApi.getData()` 获取传递的数据
- ✅ 查看模式禁用编辑
- ✅ 使用 `defineExpose(DrawerApi)` 暴露 API

## 📋 权限控制

### 工具栏按钮权限

```typescript
{
  label: '新增',
  auth: ['admin', 'sys:role:save'],
}
```

### 行操作按钮权限

```typescript
{
  label: '编辑',
  auth: ['admin', 'sys:role:update'],
}
```

### 权限码格式

```
['admin', '{appCode}:{module}:{action}']

示例：
['admin', 'sys:role:save']      // 新增
['admin', 'sys:role:update']    // 修改
['admin', 'sys:role:remove']    // 删除
```
