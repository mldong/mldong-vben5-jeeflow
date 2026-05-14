---
trigger: always_on
---

# 组件使用规范

> 组件按需引入，使用 Vben 的 Modal 和 Drawer

## 🎯 核心原则

### 按需引入

```vue
<script lang="ts" setup>
// ✅ 正确：按需引入
import { Button, message } from 'ant-design-vue';
import { useVbenModal, useVbenDrawer } from '@vben/common-ui';

// ❌ 错误：不要使用全局组件
// <a-button>, <a-modal>, <a-drawer>
</script>
```

## 📦 Vben Modal 使用

### 基本用法

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';

const isUpdate = ref(false);
const record = ref();

const [Modal, modalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange(isOpen) {
    // 打开时
    isUpdate.value = modalApi.getData()?.isUpdate ?? false;
    if (isOpen && isUpdate.value) {
      const data = modalApi.getData();
      record.value = data.record;
      // 加载数据
      formApi.setValues(data);
    }
  },
  onConfirm() {
    // 确认按钮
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
  <Modal title="角色信息">
    <!-- 表单内容 -->
  </Modal>
</template>
```

### 父组件调用

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import RoleForm from './form.vue';

const roleFormRef = ref();

const handleAdd = () => {
  roleFormRef.value.setData({ isUpdate: false });
  roleFormRef.value.open();
};

const handleEdit = (record: any) => {
  roleFormRef.value.setData({ 
    isUpdate: true, 
    record 
  });
  roleFormRef.value.open();
};
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <Button type="primary" @click="handleAdd">新增</Button>
      </template>
      <template #ACTION="{ row }">
        <Button @click="handleEdit(row)">编辑</Button>
      </template>
    </Grid>
    
    <RoleForm ref="roleFormRef" />
  </Page>
</template>
```

## 📂 Vben Drawer 使用

### 基本用法

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { useVbenDrawer } from '@vben/common-ui';
import { message, Tree } from 'ant-design-vue';

const record = ref();
const treeData = ref([]);

const [Drawer, DrawerApi] = useVbenDrawer({
  destroyOnClose: true,
  onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
    if (isOpen) {
      // 加载数据
      loadData();
    }
  },
  onConfirm() {
    // 提交数据
    saveData();
  },
});

defineExpose(DrawerApi);
</script>

<template>
  <Drawer title="授权菜单" class="w-[40%]">
    <Tree :tree-data="treeData" />
  </Drawer>
</template>
```

### 父组件调用

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import AuthMenu from './auth-menu.vue';

const authMenuRef = ref();

const handleAuthMenu = (record: any) => {
  authMenuRef.value.setData({ record });
  authMenuRef.value.open();
};
</script>

<template>
  <Grid>
    <template #ACTION="{ row }">
      <Button @click="handleAuthMenu(row)">授权菜单</Button>
    </template>
  </Grid>
  
  <AuthMenu ref="authMenuRef" />
</template>
```

## 🔧 TableAction 组件

### 工具栏按钮

```vue
<template>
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
          {
            label: '删除',
            type: 'primary',
            danger: true,
            icon: 'ant-design:delete-outlined',
            auth: ['admin', 'sys:role:remove'],
            onClick: handleBatchDelete,
          },
        ]"
      />
    </template>
  </Grid>
</template>
```

### 行操作按钮

```vue
<template>
  <Grid>
    <template #ACTION="{ row }">
      <TableAction
        :actions="[
          {
            label: '编辑',
            type: 'link',
            size: 'small',
            icon: 'ant-design:edit-outlined',
            auth: ['admin', 'sys:role:update'],
            onClick: () => handleEdit(row),
          },
          {
            label: '删除',
            type: 'link',
            size: 'small',
            danger: true,
            icon: 'ant-design:delete-outlined',
            auth: ['admin', 'sys:role:remove'],
            onClick: () => handleDelete(row),
          },
          {
            label: '更多',
            type: 'link',
            size: 'small',
            dropdownActions: [
              {
                label: '授权菜单',
                auth: ['admin', 'sys:rbac:saveRoleMenu'],
                onClick: () => handleAuthMenu(row),
              },
              {
                label: '成员管理',
                onClick: () => handleUserRole(row),
              },
            ],
          },
        ]"
      />
    </template>
  </Grid>
</template>
```

## 🎨 Ant Design Vue 组件

### 按需引入

```vue
<script lang="ts" setup>
import {
  Button,
  message,
  Modal,
  Form,
  Input,
  Select,
  Table,
  Tag,
  Tabs,
  TabPane,
  Tree,
  Card,
} from 'ant-design-vue';
</script>
```

### 使用示例

```vue
<template>
  <Button type="primary" @click="handleClick">按钮</Button>
  <Tag color="blue">标签</Tag>
  <Input v-model:value="value" placeholder="请输入" />
</template>
```

## ❌ 禁止使用的方式

```vue
<!-- ❌ 错误：不要使用全局组件 -->
<template>
  <a-button>按钮</a-button>
  <a-modal>弹窗</a-modal>
  <a-drawer>抽屉</a-drawer>
  <a-form>表单</a-form>
  <a-table>表格</a-table>
</template>
```

## ✅ 总结

| 组件 | 使用方式 |
|------|---------|
| **弹窗** | `useVbenModal()` |
| **抽屉** | `useVbenDrawer()` |
| **按钮** | `import { Button } from 'ant-design-vue'` |
| **消息** | `import { message } from 'ant-design-vue'` |
| **表格操作** | `<TableAction>` |
| **其他组件** | 按需引入 `ant-design-vue` |
