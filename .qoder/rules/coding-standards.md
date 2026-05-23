---
trigger: always_on
---

# mldong-vben5 开发规范（主文件）

> 本文档是开发规范的核心索引，包含最常用的基础规范。详细规范请查看对应的子文档。

## 📚 规范索引

| 规范文档 | 说明 | 触发方式 | 适用范围 |
| --- | --- | --- | --- |
| [命名规范](./naming-conventions.md) | 文件、目录、组件命名规则 | 🟢 全局 | 所有代码 |
| [API 接口规范](./api-standards.md) | API 文件编写规范 | 🟡 按文件 | `src/api/` |
| [组件使用规范](./component-usage.md) | 组件引入和 Vben 组件使用 | 🟢 全局 | 所有 Vue 文件 |
| [图标使用规范](./icon-usage.md) | Icon组件、Iconify图标使用 | 🟢 全局 | 所有 Vue 文件 |
| [页面开发规范](./page-standards.md) | 列表页、表单页、详情页规范 | 🟡 按文件 | `src/views/` |
| [路由配置规范](./route-standards.md) | 前端路由配置和菜单同步 | 🟡 按文件 | `src/router/routes/modules/` |
| [扩展模式文档](./extension-patterns/README.md) | 7 种扩展功能开发模式 | 🔵 AI决策 | 复杂业务场景 |

---

## 🏷️ 命名规范（核心）

### 统一使用 kebab-case

**所有文件和目录**统一使用 kebab-case（短横线）命名：

```
✅ 正确：
src/views/sys/user/index.vue
src/views/sys/user/user-form.vue
src/api/sys/user-role.ts
src/components/form/api-dict.vue

❌ 错误：
src/views/sys/User/index.vue
src/views/sys/user/UserForm.vue
src/api/sys/userRole.ts
```

**详细说明**：[查看完整命名规范](./naming-conventions.md)

---

## 🔌 API 接口规范（核心）

### 文件结构

```typescript
import { requestClient } from '#/api/request';

/**
 * 分页查询角色列表
 * @param data
 */
export async function sysRolePage(data: any) {
  return requestClient.post<any>('/sys/role/page', data);
}
/**
 * 添加角色
 * @param data 参数
 */
export async function sysRoleSave(data: any) {
  return requestClient.post('/sys/role/save', data);
}
```

### 核心规则

| 规则         | 说明                 |
| ------------ | -------------------- |
| **参数**     | 统一使用 `data: any` |
| **请求方式** | 统一使用 POST        |
| **注释格式** | JSDoc `/** ... */`   |
| **函数间距** | 函数之间无空行       |
| **列表查询** | 使用 `post<any>`     |
| **其他操作** | 使用 `post`          |

### 命名规范

```typescript
// 标准 CRUD
sysRolePage; // 分页查询
sysRoleSave; // 新增
sysRoleUpdate; // 修改
sysRoleRemove; // 删除
sysRoleDetail; // 详情

// 特殊操作（无模块前缀）
grantDataScope; // 授权数据权限
resetPassword; // 重置密码
```

### 接口地址规范

- **标准 CRUD**: `/{module}/{entity}/{action}` (action 小写)
- **特殊操作**: `/{module}/{entity}/{action}` (action 驼峰)

**详细说明**：[查看完整 API 规范](./api-standards.md)

---

## 🧩 组件使用规范（核心）

> ⚠️ **技能优先**：涉及表单/表格/弹窗/抽屉时，必须先加载对应技能
>
> - 表单开发 → `Skill('vben5-form')`
> - 表格开发 → `Skill('vben5-grid')`
> - 弹窗抽屉 → `Skill('vben5-modal-drawer')`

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

### Vben Modal 使用

```vue
<script lang="ts" setup>
const [Modal, modalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange(isOpen) {
    if (isOpen && isUpdate.value) {
      // 加载数据
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        // 提交数据
      }
    });
  },
});
defineExpose(modalApi);
</script>
```

### Vben Drawer 使用

```vue
<script lang="ts" setup>
const [Drawer, DrawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    if (isOpen) {
      // 加载数据
    }
  },
});
defineExpose(DrawerApi);
</script>
```

**详细说明**：[查看完整组件规范](./component-usage.md)

---

## 📄 页面开发规范（核心）

> ⚠️ **技能优先**：开发列表页/表单页时，必须先加载对应技能
>
> - 列表页 → `Skill('vben5-grid')` + `Skill('crud')`
> - 表单页 → `Skill('vben5-form')`

### 列表页骨架

```vue
<script lang="ts" setup>
import { Page } from '@vben/common-ui';
import { useVbenVxeGrid, useVbenForm } from '#/adapter/vxe-table';
import { formSchemas, gridSchemas, searchFormSchemas } from './schemas';

const [Form, formApi] = useVbenForm({ ...formSchemas });
const [Grid, gridApi] = useVbenVxeGrid({
  ...gridSchemas,
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        return await xxxPage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
});
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <!-- 工具栏按钮 -->
      </template>
      <template #ACTION="{ row }">
        <!-- 行操作按钮 -->
      </template>
    </Grid>
  </Page>
</template>
```

**详细说明**：[查看完整页面规范](./page-standards.md)

---

## 🔀 路由配置规范（核心）

> ⚠️ **技能优先**：配置路由时，必须先加载对应技能 → `Skill('vben5-route')`

### 路由结构

```typescript
{
  meta: {
    icon: 'ant-design:user-outlined',
    title: '用户管理',
    order: 10,
    perms: ['admin', 'sys:user'],
    component: '/sys/user/index',  // ⚠️ 必须配置，用于同步菜单
    btns: {                         // ⚠️ 必须配置，用于同步按钮权限
      'sys:user:page': '分页查询用户',
      'sys:user:save': '添加用户',
    },
  },
  name: 'sys:user',
  path: '/sys/user/index',
  component: () => import('#/views/sys/user/index.vue'),
}
```

### 命名规范

| 字段 | 格式 | 示例 |
| --- | --- | --- |
| **name** | 冒号分隔 | `sys:user` |
| **path** | 斜杠分隔 | `/sys/user/index` |
| **meta.component** | 无 .vue 后缀 | `/sys/user/index` |
| **component** | 有 .vue 后缀 | `() => import('#/views/sys/user/index.vue')` |

### 同步菜单

路由配置修改后，必须同步菜单：

1. 进入：**系统设置 → 菜单管理 → 前端路由**
2. 点击：**同步前端路由** 按钮
3. 验证：在菜单管理中查看新增的菜单和按钮权限

**详细说明**：[查看完整路由规范](./route-standards.md)

---

## 🚀 扩展功能开发模式

项目总结了 7 种扩展模式，覆盖常见复杂业务场景：

| 模式       | 场景        | 说明                    |
| ---------- | ----------- | ----------------------- |
| **模式 1** | Drawer 扩展 | 字典项管理等附属功能    |
| **模式 2** | Modal 扩展  | 授权菜单等复杂交互      |
| **模式 3** | 工具栏扩展  | 枚举字典等工具栏按钮    |
| **模式 4** | 多应用 Tab  | 角色管理（多应用切换）  |
| **模式 5** | 多角色入口  | 认定业务（多阶段流程）  |
| **模式 6** | 主从模块    | 字典 + 字典项（一对多） |
| **模式 7** | 自定义组件  | 按钮配置、地址对象等    |

**详细文档**：[查看扩展模式文档](./extension-patterns/README.md)

---

## 📋 快速参考

### 权限码格式

```typescript
// 格式: ['admin', '{appCode}:{module}:{action}']
auth: ['admin', 'sys:role:save']; // 新增
auth: ['admin', 'sys:role:update']; // 修改
auth: ['admin', 'sys:rbac:saveRoleMenu']; // 跨模块
```

### 常用图标

```
ant-design:user-outlined
ant-design:setting-outlined
ant-design:database-outlined
ant-design:form-outlined
ant-design:table-outlined
```

### 接口地址规范

| 操作     | 格式                             | 示例                       |
| -------- | -------------------------------- | -------------------------- |
| 分页查询 | `/{module}/{entity}/page`        | `/sys/role/page`           |
| 新增     | `/{module}/{entity}/save`        | `/sys/role/save`           |
| 修改     | `/{module}/{entity}/update`      | `/sys/role/update`         |
| 删除     | `/{module}/{entity}/remove`      | `/sys/role/remove`         |
| 详情     | `/{module}/{entity}/detail`      | `/sys/role/detail`         |
| 特殊操作 | `/{module}/{entity}/{camelCase}` | `/sys/role/grantDataScope` |

### 分页接口响应（消费端）

调用分页接口后返回的数据结构（`requestClient` 已解包 `{ code, msg, data }`）：

```typescript
// ⚠️ 字段名固定：rows（非 records/data/list）、recordCount（非 total）
{ rows: [...], recordCount: 100, totalPage: 10, pageSize: 10, pageNum: 1 }
```

详细规范：[API 接口规范 - 后端响应规范](./api-standards.md)

---

## 📖 完整规范文档

- [命名规范](./naming-conventions.md)
- [API 接口规范](./api-standards.md)
- [组件使用规范](./component-usage.md)
- [页面开发规范](./page-standards.md)
- [路由配置规范](./route-standards.md)
- [扩展模式文档](./extension-patterns/README.md)
