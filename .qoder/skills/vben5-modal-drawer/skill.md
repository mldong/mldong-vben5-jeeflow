---
name: vben5-modal-drawer
description: Vben5 Modal 和 Drawer 组件使用指南，包括 useVbenModal/useVbenDrawer 的两种使用模式、API 方法、回调钩子等。当需要使用弹窗、抽屉、确认对话框或表单弹窗时使用此技能。
---

# Vben5 Modal 和 Drawer 使用技能

本文档提供 Vben5 框架 Modal（弹窗）和 Drawer（抽屉）组件的完整使用指南。

## 📋 目录

- [导入方式](#导入方式)
- [使用模式](#使用模式)
- [Modal 使用](#modal-使用)
- [Drawer 使用](#drawer-使用)
- [API 方法](#api-方法)
- [回调钩子](#回调钩子)
- [常用配置](#常用配置)
- [真实场景示例](#真实场景示例)
- [注意事项](#注意事项)

---

## 导入方式

```typescript
import { useVbenModal, useVbenDrawer } from '@vben/common-ui';
```

---

## 使用模式

### 模式一（推荐）：父组件 + 子组件 ref

**原理**：父组件定义 `useVbenModal/Drawer`，子组件中直接使用并通过 `defineExpose` 暴露 API。

```
┌─────────────────────────────────────────────────────┐
│                     父组件                            │
│  ┌─────────────────────────────────────────────┐   │
│  │ const modalFormRef = ref()                  │   │
│  │ const handleOpen = () => {                  │   │
│  │   modalFormRef.value.setData({...});        │   │
│  │   modalFormRef.value.open();                │   │
│  │ }                                           │   │
│  │                                              │   │
│  │ <ModalForm ref="modalFormRef" />           │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│                     子组件                            │
│  ┌─────────────────────────────────────────────┐   │
│  │ const [Modal, modalApi] = useVbenModal({...})│   │
│  │                                              │   │
│  │ defineExpose(modalApi);  // 暴露API          │   │
│  │                                              │   │
│  │ <Modal>...内容...</Modal>                   │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### 模式二：组件内直接使用

在单个组件内直接使用，不需要 ref 调用：

```typescript
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      // 打开时的逻辑
    }
  },
});
```

---

## Modal 使用

### 基本结构

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { useVbenModal } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/form';
import { message } from 'ant-design-vue';

const isUpdate = ref(false);
const record = ref<Record<string, any>>({});

// 创建表单
const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  schema: [...],
});

// 创建 Modal
const [Modal, modalApi] = useVbenModal({
  closeOnClickModal: false,  // 点击遮罩不关闭
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{ isUpdate: boolean; record?: any }>();
      isUpdate.value = data?.isUpdate ?? false;
      record.value = data?.record || {};

      if (isUpdate.value && record.value.id) {
        // 加载数据
        formApi.setValues({...});
      } else {
        formApi.resetForm();
      }
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });

        // 模拟提交
        setTimeout(() => {
          message.success(isUpdate.value ? '修改成功' : '新增成功');
          modalApi.close();
          modalApi.setState({ loading: false, confirmLoading: false });
        }, 1000);
      }
    });
  },
  onCancel() {
    modalApi.close();
  },
});

// 暴露 API 给父组件
defineExpose(modalApi);
</script>

<template>
  <Modal :title="isUpdate ? '编辑' : '新增'" class="w-[50%]">
    <Form />
  </Modal>
</template>
```

### 父组件调用

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import UserForm from './form.vue';

const userFormRef = ref();

// 打开新增
const handleAdd = () => {
  userFormRef.value.setData({ isUpdate: false, record: {} });
  userFormRef.value.open();
};

// 打开编辑
const handleEdit = (record: any) => {
  userFormRef.value.setData({ isUpdate: true, record });
  userFormRef.value.open();
};
</script>

<template>
  <div>
    <Button type="primary" @click="handleAdd">新增</Button>
    <UserForm ref="userFormRef" />
  </div>
</template>
```

---

## Drawer 使用

Drawer 使用方式与 Modal 完全相同，只是组件名称不同。

### 基本结构

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { useVbenDrawer } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/form';
import { message } from 'ant-design-vue';

const isUpdate = ref(false);
const record = ref<Record<string, any>>({});

const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  schema: [...],
});

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<{ isUpdate: boolean; record?: any }>();
      isUpdate.value = data?.isUpdate ?? false;
      record.value = data?.record || {};

      if (isUpdate.value && record.value.id) {
        formApi.setValues({...});
      } else {
        formApi.resetForm();
      }
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        drawerApi.lock();

        setTimeout(() => {
          message.success(isUpdate.value ? '修改成功' : '新增成功');
          drawerApi.close();
        }, 1000);
      }
    });
  },
  onCancel() {
    drawerApi.close();
  },
});

defineExpose(drawerApi);
</script>

<template>
  <Drawer :title="isUpdate ? '编辑' : '新增'">
    <Form />
  </Drawer>
</template>
```

---

## API 方法

### 核心方法

| 方法               | 说明                   | 返回值                 |
| ------------------ | ---------------------- | ---------------------- |
| `open()`           | 打开弹窗               | void                   |
| `close()`          | 关闭弹窗               | void                   |
| `setData(payload)` | 设置共享数据           | `this`（支持链式调用） |
| `getData<T>()`     | 获取共享数据           | `T`                    |
| `setState(state)`  | 设置状态               | `this`（支持链式调用） |
| `lock()`           | 锁定弹窗，显示加载状态 | `this`                 |
| `unlock()`         | 解锁弹窗               | `this`                 |

### 使用示例

```typescript
// 打开并传递数据
modalApi.setData({ id: 1, name: 'test' }).open();

// 链式调用
modalApi.setState({ title: '新标题', loading: true }).open();

// 获取数据
const data = modalApi.getData<{ id: number; name: string }>();
console.log(data.id, data.name);

// 锁定状态
drawerApi.lock();
setTimeout(() => drawerApi.unlock(), 3000);
```

---

## 回调钩子

| 钩子                   | 说明                                |
| ---------------------- | ----------------------------------- |
| `onOpenChange(isOpen)` | 弹窗打开/关闭时触发                 |
| `onConfirm()`          | 点击确认按钮时触发                  |
| `onCancel()`           | 点击取消按钮时触发                  |
| `onBeforeClose()`      | 关闭前触发，返回 `false` 可阻止关闭 |
| `onClosed()`           | 关闭动画结束后触发                  |
| `onOpened()`           | 打开动画结束后触发                  |

### 使用示例

```typescript
const [Modal, modalApi] = useVbenModal({
  // 打开状态变化
  onOpenChange(isOpen) {
    if (isOpen) {
      console.log('弹窗打开了');
      // 加载数据等操作
    } else {
      console.log('弹窗关闭了');
    }
  },

  // 确认操作
  onConfirm() {
    console.log('用户点击了确认');
  },

  // 取消操作
  onCancel() {
    console.log('用户点击了取消');
    modalApi.close();
  },

  // 关闭前（可阻止关闭）
  onBeforeClose: async () => {
    const isDirty = await checkFormDirty();
    if (isDirty) {
      const confirmed = await confirm('有未保存的更改，确定关闭吗？');
      return confirmed;
    }
    return true;
  },

  // 关闭完成
  onClosed() {
    console.log('关闭动画结束了');
  },

  // 打开完成
  onOpened() {
    console.log('打开动画结束了');
  },
});
```

---

## 常用配置

### ModalProps

| 属性               | 类型    | 默认值 | 说明             |
| ------------------ | ------- | ------ | ---------------- |
| title              | string  | ''     | 弹窗标题         |
| class              | string  | ''     | 自定义类名       |
| width              | string  | ''     | 弹窗宽度         |
| closeOnClickModal  | boolean | true   | 点击遮罩关闭     |
| closeOnPressEscape | boolean | true   | ESC 键关闭       |
| footer             | boolean | true   | 显示底部按钮     |
| showCancelButton   | boolean | true   | 显示取消按钮     |
| showConfirmButton  | boolean | true   | 显示确认按钮     |
| cancelText         | string  | '取消' | 取消按钮文字     |
| confirmText        | string  | '确定' | 确认按钮文字     |
| confirmLoading     | boolean | false  | 确认按钮 loading |
| loading            | boolean | false  | 内容区 loading   |
| destroyOnClose     | boolean | true   | 关闭时销毁       |
| draggable          | boolean | false  | 是否可拖拽       |
| fullscreen         | boolean | false  | 是否全屏         |
| fullscreenButton   | boolean | true   | 显示全屏按钮     |
| centered           | boolean | false  | 居中显示         |
| modal              | boolean | true   | 显示遮罩         |
| overlayBlur        | number  | 0      | 遮罩模糊效果     |

### DrawerProps

| 属性               | 类型      | 默认值     | 说明                      |
| ------------------ | --------- | ---------- | ------------------------- | -------- | ------- | -------- |
| title              | string    | ''         | 抽屉标题                  |
| class              | string    | ''         | 自定义类名                |
| placement          | 'left' \\ | 'right' \\ | 'top' \\                  | 'bottom' | 'right' | 弹出位置 |
| width              | string    | ''         | 抽屉宽度                  |
| height             | string    | ''         | 抽屉高度（top/bottom 时） |
| closable           | boolean   | true       | 显示关闭按钮              |
| closeOnClickModal  | boolean   | true       | 点击遮罩关闭              |
| closeOnPressEscape | boolean   | true       | ESC 键关闭                |
| footer             | boolean   | true       | 显示底部按钮              |
| showCancelButton   | boolean   | true       | 显示取消按钮              |
| showConfirmButton  | boolean   | true       | 显示确认按钮              |
| destroyOnClose     | boolean   | true       | 关闭时销毁                |

---

## 真实场景示例

### 场景1：用户管理表单

```typescript
// 用户表单子组件 (form.vue)
const [Modal, modalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{
        isUpdate: boolean;
        record?: any;
        gridApi?: any;
      }>();
      isUpdate.value = data?.isUpdate ?? false;
      record.value = data?.record || {};
      gridApi.value = data?.gridApi ?? null;

      if (isUpdate.value && record.value.id) {
        sysUserDetail({ id: record.value.id }).then((data) => {
          formApi.setValues({
            ...data,
            roleIdList: data.roleIds ? data.roleIds.split(',') : [],
          });
        });
      } else {
        formApi.resetForm();
      }
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = isUpdate.value ? sysUserUpdate : sysUserSave;
        submitApi(values)
          .then(() => {
            message.success('保存成功');
            isUpdate.value ? gridApi.value?.query() : gridApi.value?.reload();
            modalApi.close();
          })
          .finally(() => {
            modalApi.setState({ loading: false, confirmLoading: false });
          });
      }
    });
  },
});

defineExpose(modalApi);
```

```vue
<!-- 用户管理列表 (index.vue) -->
<script setup>
const userFormRef = ref();

const handleAdd = () => {
  userFormRef.value.setData({ isUpdate: false, gridApi });
  userFormRef.value.open();
};

const handleEdit = (record: any) => {
  userFormRef.value.setData({ isUpdate: true, record, gridApi });
  userFormRef.value.open();
};
</script>

<template>
  <div>
    <Button type="primary" @click="handleAdd">新增</Button>
    <UserForm ref="userFormRef" />
  </div>
</template>
```

### 场景2：详情弹窗（无底部按钮）

```typescript
const [Modal, ModalApi] = useVbenModal({
  footer: false, // 不显示底部按钮
  onOpenChange(isOpen) {
    if (isOpen) {
      const record = ModalApi.getData()?.record;
      // 加载详情数据
    }
  },
});

defineExpose(ModalApi);
```

```vue
<template>
  <Modal class="w-[60%]" title="用户详情">
    <ConfigDetail />
  </Modal>
</template>
```

---

## 注意事项

### 1. 子组件必须暴露 API

```typescript
// ❌ 错误：没有暴露 API
const [Modal, modalApi] = useVbenModal({...});
// 父组件无法调用

// ✅ 正确：暴露 API
const [Modal, modalApi] = useVbenModal({...});
defineExpose(modalApi);
```

### 2. 父组件必须定义 ref 并引用

```vue
<script setup>
// ❌ 错误：没有定义 ref
import UserForm from './form.vue';
// modalFormRef 不存在

// ✅ 正确：定义 ref
const userFormRef = ref();
import UserForm from './form.vue';
</script>

<template>
  <!-- ❌ 错误：没有绑定 ref -->
  <UserForm />

  <!-- ✅ 正确：绑定 ref -->
  <UserForm ref="userFormRef" />
</template>
```

### 3. 使用 setData 传递数据

```typescript
// ❌ 错误：直接 open
modalFormRef.value.open(); // 没有传递数据

// ✅ 正确：先 setData 再 open
modalFormRef.value.setData({ isUpdate: true, record });
modalFormRef.value.open();
```

### 4. Modal 和 Drawer 的区别

| 特性     | Modal               | Drawer            |
| -------- | ------------------- | ----------------- |
| 弹出方向 | 居中显示            | 从侧边滑入        |
| 适用场景 | 简短表单、确认框    | 长表单、详情页    |
| 宽度控制 | `class="w-[600px]"` | `class="w-[40%]"` |
| 位置控制 | `centered`          | `placement`       |

### 5. 锁定状态防止重复提交

```typescript
onConfirm() {
  // ✅ 正确：锁定后提交
  drawerApi.lock();
  submitApi(values)
    .then(() => {
      message.success('保存成功');
      drawerApi.close();
    })
    .catch(() => {
      drawerApi.unlock();  // 失败时解锁
    });
}

// ❌ 错误：没有锁定
onConfirm() {
  submitApi(values);  // 用户可能多次点击
}
```

### 6. Modal 和 Drawer 组件必须放在模板中

```vue
<template>
  <!-- ✅ 正确：子组件必须在模板中 -->
  <UserForm ref="userFormRef" />
  <RoleDrawer ref="roleDrawerRef" />

  <!-- ✅ 正确：简单弹窗也必须在模板中 -->
  <SimpleModal />
</template>
```

---

## 完整示例文件

参考项目中的真实使用场景：

- `apps/web-antd/src/views/sys/user/form.vue` - 用户表单 Modal
- `apps/web-antd/src/views/sys/user/grant-role.vue` - 授权角色 Modal
- `apps/web-antd/src/views/sys/user/detail.vue` - 用户详情 Modal
- `playground/src/views/examples/modal/` - Modal 示例
- `playground/src/views/examples/drawer/` - Drawer 示例
- `playground/src/views/system/role/modules/form.vue` - 角色表单 Drawer

---

> **提示**：Vben5 Modal/Drawer 组件基于 `packages/@core/ui-kit/popup-ui` 实现，核心源码位于 `use-modal.ts` 和 `use-drawer.ts`。
