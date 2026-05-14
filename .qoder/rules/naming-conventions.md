---
trigger: always_on
---

# 命名规范

> 所有文件和目录统一使用 kebab-case（短横线）命名

## 📁 目录命名

```
✅ 正确：
src/views/sys/user/
src/views/sys/dict-item/
src/views/biz/recognition/

❌ 错误：
src/views/sys/User/
src/views/sys/dictItem/
src/views/biz/Recognition/
```

## 📄 文件命名

### Vue 组件文件

```
✅ 正确：
index.vue
user-form.vue
auth-menu.vue
dict-item-wrap.vue

❌ 错误：
Index.vue
UserForm.vue
AuthMenu.vue
DictItemWrap.vue
```

### API 文件

```
✅ 正确：
src/api/sys/user.ts
src/api/sys/user-role.ts
src/api/biz/recognition.ts

❌ 错误：
src/api/sys/User.ts
src/api/sys/userRole.ts
src/api/biz/Recognition.ts
```

### Schema 文件

```
✅ 正确：
schemas/index.ts
schemas/search-form.ts
schemas/grid.ts
schemas/form.ts

❌ 错误：
schemas/Index.ts
schemas/SearchForm.ts
schemas/Grid.ts
schemas/Form.ts
```

## 🧩 组件命名

### 组件文件名

```
✅ 正确：
src/components/table-action/index.vue
src/components/icon/icon.vue
src/components/form/api-dict.vue

❌ 错误：
src/components/TableAction/index.vue
src/components/icon/Icon.vue
src/components/form/ApiDict.vue
```

### Schema 中的组件引用

在 Schema 中使用组件时，使用 PascalCase（组件注册后的名称）：

```typescript
// ✅ 正确：使用组件注册名（PascalCase）
{
  fieldName: 'status',
  component: 'Select',
}

// ❌ 错误：使用文件名
{
  fieldName: 'status',
  component: 'select',
}
```

## 🔌 API 函数命名

### 标准 CRUD

```typescript
// ✅ 正确：模块 + 实体 + 操作（PascalCase）
export async function sysRolePage(data: any) {}
export async function sysRoleSave(data: any) {}
export async function sysRoleUpdate(data: any) {}
export async function sysRoleRemove(data: any) {}
export async function sysRoleDetail(data: any) {}

// ❌ 错误
export async function sys_role_page(data: any) {}
export async function sysrolePage(data: any) {}
export async function getSysRoleList(data: any) {}
```

### 特殊操作

```typescript
// ✅ 正确：无模块前缀，驼峰命名
export async function grantDataScope(data: any) {}
export async function resetPassword(data: any) {}

// ❌ 错误
export async function sysRoleGrantDataScope(data: any) {}
export async function grant_data_scope(data: any) {}
```

## 📊 变量命名

### Vue 组件内部

```vue
<script lang="ts" setup>
// ✅ 正确：camelCase
const formApi = ref();
const gridApi = ref();
const isUpdate = ref(false);
const record = ref();

const handleAdd = () => {};
const handleEdit = (record: any) => {};

// ❌ 错误：其他命名方式
const FormApi = ref();
const form_api = ref();
const is_update = ref(false);
</script>
```

### Props 命名

```vue
<script lang="ts" setup>
// ✅ 正确：camelCase
const props = defineProps({
  appCode: {
    type: String,
    default: undefined,
  },
  dictId: {
    type: [String, Number],
    default: undefined,
  },
  entryType: {
    type: String,
    default: 'apply',
  },
});
</script>

<!-- ✅ 正确：模板中使用 kebab-case -->
<template>
  <ChildComponent
    :app-code="appCode"
    :dict-id="dictId"
    :entry-type="entryType"
  />
</template>
```

## 🏷️ 路由命名

### 路由 name

```typescript
// ✅ 正确：冒号分隔
{
  name: 'sys:user',
  name: 'sys:role',
  name: 'biz:recognition:apply',
}

// ❌ 错误
{
  name: 'sysUser',
  name: 'sys_user',
  name: 'SysUser',
}
```

### 路由 path

```typescript
// ✅ 正确：斜杠分隔，kebab-case
{
  path: '/sys/user/index',
  path: '/sys/dict-item/index',
  path: '/biz/recognition/apply',
}

// ❌ 错误
{
  path: '/sys/userIndex',
  path: '/sys/dictItem/index',
  path: '/Sys/User/Index',
}
```

## 🔑 权限码命名

```typescript
// ✅ 正确：冒号分隔，小写
auth: ['admin', 'sys:user:page']
auth: ['admin', 'sys:user:save']
auth: ['admin', 'sys:role:update']

// ❌ 错误
auth: ['admin', 'sys:userPage']
auth: ['admin', 'sys:user_page']
auth: ['admin', 'Sys:User:Page']
```

## 📝 总结

| 类型 | 命名规则 | 示例 |
|------|---------|------|
| **目录** | kebab-case | `src/views/sys/user/` |
| **Vue 文件** | kebab-case | `user-form.vue` |
| **API 文件** | kebab-case | `user-role.ts` |
| **API 函数** | PascalCase | `sysRolePage` |
| **组件文件** | kebab-case | `table-action.vue` |
| **组件引用** | PascalCase | `TableAction` |
| **变量** | camelCase | `formApi`, `handleAdd` |
| **Props** | camelCase（代码）/ kebab-case（模板） | `appCode` / `:app-code` |
| **路由 name** | 冒号分隔 | `sys:user` |
| **路由 path** | 斜杠 + kebab-case | `/sys/user/index` |
| **权限码** | 冒号分隔，小写 | `sys:user:page` |
