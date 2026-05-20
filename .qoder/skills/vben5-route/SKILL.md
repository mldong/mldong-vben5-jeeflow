---
name: vben5-route
description: Vben5路由配置使用指南，包括meta扩展配置项（activePath、perms、btns）、菜单高亮与激活路径、按钮权限配置、前端路由同步到后端。当需要配置路由、设置菜单权限、同步前端路由或处理菜单高亮时使用此技能。
---

# Vben5 路由配置技能

本文档提供 Vben5 框架路由配置的完整使用指南，包括 meta 扩展配置项、菜单同步、权限控制等。

## 📋 目录

- [RouteMeta 配置项](#routemeta-配置项)
- [常用配置示例](#常用配置示例)
- [activePath 使用场景](#activepath-使用场景)
- [权限配置说明](#权限配置说明)
- [同步菜单配置](#同步菜单配置)

---

## RouteMeta 配置项

在 Vben5 前端路由模式下，`meta` 对象扩展了许多有用的配置项。

**定义位置**：`packages/@core/base/typings/src/vue-router.d.ts`

### 完整配置项列表

#### 菜单与标签页控制

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| **title** | string | - | 标题名称（必填） |
| **icon** | string/Component | - | 图标（菜单/tab） |
| **activeIcon** | string | - | 激活图标（菜单/tab） |
| **activePath** | string | '' | 当前激活的菜单，有时候不想激活现有菜单，需要激活父级菜单时使用 |
| **order** | number | - | 用于路由→菜单排序 |
| **badge** | string | - | 徽标 |
| **badgeType** | string | - | 徽标类型：'dot'、'normal' |
| **badgeVariants** | string | - | 徽标颜色：'default'、'destructive'、'primary'、'success'、'warning' |

#### 显示控制

| 配置项                 | 类型    | 默认值 | 说明                         |
| ---------------------- | ------- | ------ | ---------------------------- |
| **hideInMenu**         | boolean | false  | 当前路由在菜单中不展现       |
| **hideInTab**          | boolean | false  | 当前路由在标签页不展现       |
| **hideInBreadcrumb**   | boolean | false  | 当前路由在面包屑中不展现     |
| **hideChildrenInMenu** | boolean | false  | 当前路由的子级在菜单中不展现 |
| **fullPathKey**        | boolean | true   | 路由的完整路径作为key        |

#### 标签页控制

| 配置项              | 类型    | 默认值 | 说明               |
| ------------------- | ------- | ------ | ------------------ |
| **affixTab**        | boolean | false  | 是否固定标签页     |
| **affixTabOrder**   | number  | 0      | 固定标签页的顺序   |
| **maxNumOfOpenTab** | number  | -1     | 标签页最大打开数量 |

#### 权限控制

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| **authority** | string[] | [] | 需要特定的角色标识才可以访问 |
| **perms** | string[] | - | 需要特定的权限码标识才可以访问 |
| **ignoreAccess** | boolean | false | 忽略权限，直接可以访问 |
| **menuVisibleWithForbidden** | boolean | - | 菜单可以看到，但是访问会被重定向到403 |

#### 其他配置

| 配置项              | 类型       | 默认值 | 说明                           |
| ------------------- | ---------- | ------ | ------------------------------ |
| **keepAlive**       | boolean    | -      | 开启KeepAlive缓存              |
| **link**            | string     | -      | 外链-跳转路径                  |
| **iframeSrc**       | string     | -      | iframe 地址                    |
| **openInNewWindow** | boolean    | -      | 在新窗口打开                   |
| **noBasicLayout**   | boolean    | -      | 不使用基础布局（仅在顶级生效） |
| **query**           | Recordable | -      | 菜单所携带的参数               |
| **loaded**          | boolean    | -      | 路由是否已经加载过             |

---

## 常用配置示例

### 1. 基础菜单配置

```typescript
{
  meta: {
    title: '用户管理',
    icon: 'ant-design:user-outlined',
    order: 10,
    perms: ['admin', 'sys:user'],
    component: '/sys/user/index',  // 用于同步菜单
    btns: {                         // 用于同步按钮权限
      'sys:user:page': '分页查询用户',
      'sys:user:save': '添加用户',
    },
  },
  name: 'sys:user',
  path: '/sys/user/index',
  component: () => import('#/views/sys/user/index.vue'),
}
```

### 2. 隐藏菜单但激活父级

```typescript
{
  meta: {
    title: '用户详情',
    hideInMenu: true,           // 不在菜单中显示
    activePath: '/sys/user/index',  // 激活父级菜单
  },
  name: 'sys:user:detail',
  path: '/sys/user/detail/:id',
  component: () => import('#/views/sys/user/detail.vue'),
}
```

### 3. 固定标签页

```typescript
{
  meta: {
    title: '首页',
    icon: 'ant-design:home-outlined',
    affixTab: true,             // 固定标签页
    affixTabOrder: 0,           // 固定顺序
    hideInMenu: false,
  },
  name: 'dashboard',
  path: '/dashboard',
  component: () => import('#/views/dashboard/index.vue'),
}
```

### 4. 徽标提示

```typescript
{
  meta: {
    title: '消息中心',
    icon: 'ant-design:bell-outlined',
    badge: '99+',               // 徽标内容
    badgeType: 'normal',        // 徽标类型
    badgeVariants: 'destructive', // 徽标颜色
  },
  name: 'message',
  path: '/message',
  component: () => import('#/views/message/index.vue'),
}
```

### 5. 隐藏标签页和面包屑

```typescript
{
  meta: {
    title: '打印页面',
    hideInTab: true,            // 不在标签页显示
    hideInBreadcrumb: true,     // 不在面包屑显示
  },
  name: 'print',
  path: '/print',
  component: () => import('#/views/print/index.vue'),
}
```

### 6. 外链跳转

```typescript
{
  meta: {
    title: '官方文档',
    icon: 'ant-design:link-outlined',
    link: 'https://doc.vben.pro',  // 外链地址
    openInNewWindow: true,         // 新窗口打开
  },
  name: 'docs',
  path: '/docs',
}
```

### 7. KeepAlive 缓存

```typescript
{
  meta: {
    title: '列表页',
    icon: 'ant-design:table-outlined',
    keepAlive: true,            // 开启缓存
  },
  name: 'list',
  path: '/list',
  component: () => import('#/views/list/index.vue'),
}
```

### 8. 忽略权限

```typescript
{
  meta: {
    title: '公开页面',
    ignoreAccess: true,         // 忽略权限验证
  },
  name: 'public',
  path: '/public',
  component: () => import('#/views/public/index.vue'),
}
```

---

## activePath 使用场景

### 场景 1：详情页激活父级菜单

```typescript
// 列表页
{
  meta: {
    title: '用户管理',
    icon: 'ant-design:user-outlined',
  },
  name: 'sys:user',
  path: '/sys/user/index',
}

// 详情页（不在菜单中显示，但激活用户管理菜单）
{
  meta: {
    title: '用户详情',
    hideInMenu: true,
    activePath: '/sys/user/index',  // 激活父级菜单
  },
  name: 'sys:user:detail',
  path: '/sys/user/detail/:id',
}
```

**效果**：

- 访问 `/sys/user/detail/1` 时
- 菜单不显示“用户详情”
- 但左侧菜单高亮“用户管理”
- 面包屑显示：首页 > 用户管理 > 用户详情

### 场景 2：文章列表 → 文章详情（实战案例）

这是一个最常见的 CRUD 业务场景：

**路由配置**：

```typescript
// 文章列表页（常规路由，显示在菜单中）
{
  meta: {
    icon: 'ant-design:read-outlined',
    title: '文章管理',
    component: '/demo/route/scene/article/list',
  },
  name: 'demo:route:scene:article:list',
  path: '/demo/route/scene/article/list',
  component: () => import('#/views/demo/route/article-list.vue'),
}

// 文章详情页（隐藏菜单，激活文章管理菜单）
{
  meta: {
    hideInMenu: true,  // 不显示在菜单
    activePath: '/demo/route/scene/article/list',  // 激活列表页菜单
    title: '文章详情',
  },
  name: 'demo:route:scene:article:detail',
  path: '/demo/route/scene/article/detail',
  component: () => import('#/views/demo/route/article-detail.vue'),
}
```

**列表页跳转**：

```vue
<script lang="ts" setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const handleView = (row: any) => {
  router.push({
    path: '/demo/route/scene/article/detail',
    query: { id: row.id }, // 通过 query 传递参数
  });
};
</script>

<template>
  <Button type="link" @click="handleView(row)"> 查看详情 </Button>
</template>
```

**详情页接收参数并返回**：

```vue
<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Page } from '@vben/common-ui';
import { Button } from 'ant-design-vue';

const route = useRoute();
const router = useRouter();
const article = ref<any>(null);

onMounted(() => {
  // 通过 route.query.id 获取文章 ID
  const id = Number(route.query.id);
  // 加载文章详情...
});

// 返回列表
const handleBack = () => {
  router.push('/demo/route/scene/article/list');
};
</script>

<template>
  <Page auto-content-height title="文章详情">
    <template #extra>
      <Button @click="handleBack"> 返回列表 </Button>
    </template>
    <!-- 文章内容 -->
  </Page>
</template>
```

**用户体验流程**：

```
1. 左侧菜单点击“文章管理”
   ↓
2. 显示文章列表页面
   ↓
3. 点击某行的“查看详情”按钮
   ↓
4. 跳转到文章详情页（URL: /demo/route/scene/article/detail?id=1）
   ↓
5. 左侧菜单仍然高亮“文章管理”（因为 activePath）
   ↓
6. 点击顶部“返回列表”按钮
   ↓
7. 返回文章列表页
```

### 场景 3：表单demo激活父级菜单

```typescript
// 演示页面（不在菜单中显示）
{
  meta: {
    title: '表单示例',
    hideInMenu: true,
    activePath: '/demo',  // 激活演示页面父级菜单
  },
  name: 'demo:form-examples',
  path: '/demo/form-examples',
  component: () => import('#/views/demo/form-examples/index.vue'),
}
```

**效果**：

- 访问 `/demo/form-examples` 时
- 菜单不显示"表单示例"
- 但左侧菜单高亮"演示页面"

---

## 权限配置说明

### perms（权限码）

**格式**：`['admin', '{appCode}:{module}:{action}']`

```typescript
perms: ['admin', 'sys:user:page']; // 分页查询
perms: ['admin', 'sys:user:save']; // 添加
perms: ['admin', 'sys:user:update']; // 修改
perms: ['admin', 'sys:user:remove']; // 删除
```

**规则**：

- `'admin'`：超级管理员权限
- `'sys:user:page'`：具体按钮权限码

### authority（角色标识）

```typescript
// 需要特定角色才能访问
authority: ['admin']; // 仅管理员
authority: ['admin', 'user']; // 管理员或用户
```

### ignoreAccess（忽略权限）

```typescript
{
  meta: {
    title: '公开页面',
    ignoreAccess: true,  // 无需权限即可访问
  },
}
```

---

## 同步菜单配置

### 为什么需要同步？

前端路由模式下，需要手动配置路由文件并同步到后端菜单管理。

**同步流程**：

```
1. 修改路由文件
   ↓
2. 配置 meta.component 和 meta.btns
   ↓
3. 进入"前端路由"页面
   ↓
4. 点击"同步前端路由"
   ↓
5. 路由配置同步到菜单管理
   ↓
6. 在角色管理中分配权限
```

### 同步原理

| 前端路由字段   | 后端菜单字段        | 说明     |
| -------------- | ------------------- | -------- |
| meta.component | component           | 页面路径 |
| meta.btns      | children (type=3/4) | 按钮权限 |
| meta.perms     | perms               | 访问权限 |
| meta.order     | sort                | 排序     |
| meta.icon      | icon                | 图标     |
| meta.title     | name                | 标题     |

### 完整示例

```typescript
{
  meta: {
    icon: 'ant-design:lock-outlined',
    title: '角色管理',
    order: 20,
    perms: ['admin', 'sys:role'],
    component: '/sys/role/index',  // ✅ 必须配置，用于同步菜单
    btns: {                         // ✅ 必须配置，用于同步按钮权限
      'sys:role:page': '分页查询角色',
      'sys:role:detail': '查看详情',
      'sys:role:save': '添加角色',
      'sys:role:update': '修改角色',
      'sys:role:remove': '删除角色',
      'sys:rbac:saveRoleMenu': '授权菜单',
    },
  },
  name: 'sys:role',
  path: '/sys/role/index',
  component: () => import('#/views/sys/role/index.vue'),
}
```

### 操作步骤

1. **进入**：系统设置 → 菜单管理 → 前端路由
2. **点击**：同步前端路由 按钮
3. **确认同步**：系统会将前端路由配置同步到菜单管理
4. **验证结果**：在菜单管理中查看新增的菜单和按钮权限
5. **配置权限**：在角色管理中为角色分配菜单和按钮权限

### ⚠️ 重要提醒

**新增/修改路由后，必须同步菜单！**

否则：

- ❌ 角色管理中看不到新菜单
- ❌ 无法为角色分配权限
- ❌ 按钮权限不生效

### 忽略同步的路由

某些路由不需要同步到菜单（如详情页、临时页面）：

```typescript
{
  meta: {
    title: '详情页',
    ignoreSync: true,  // ⚠️ 不同步到菜单
    hideInMenu: true,  // 菜单中不显示
  },
  name: 'sys:user:detail',
  path: '/sys/user/detail/:id',
  component: () => import('#/views/sys/user/detail.vue'),
}
```

---

## 路由文件位置

```
src/router/routes/modules/
├── sys.ts              # 系统模块路由
├── dev.ts              # 开发模块路由
├── biz.ts              # 业务模块路由
└── demo.ts             # 演示模块路由
```

## 路由模式

```typescript
// src/preferences.ts
export const preferences: Preferences = {
  app: {
    // ✅ 前端模式：手动配置路由文件
    accessMode: 'frontend',

    // ❌ 后端模式：后端返回路由
    // accessMode: 'backend',
  },
};
```

**当前使用前端模式**，需要手动配置路由文件。

---

## 命名规范

### meta.name（路由名称）

```typescript
// ✅ 正确：冒号分隔
name: 'sys:user';
name: 'sys:role';
name: 'biz:recognition:apply';

// ❌ 错误
name: 'sysUser';
name: 'sys_user';
name: 'SysUser';
```

### meta.path（路由路径）

```typescript
// ✅ 正确：斜杠分隔，kebab-case
path: '/sys/user/index';
path: '/sys/dict-item/index';
path: '/biz/recognition/apply';

// ❌ 错误
path: '/sys/userIndex';
path: '/sys/dictItem/index';
```

### meta.component（组件路径）

```typescript
// ✅ 正确：无 .vue 后缀
component: '/sys/user/index';
component: '/sys/dict-item/index';

// ❌ 错误：带 .vue 后缀
component: '/sys/user/index.vue';
```

### component（动态导入）

```typescript
// ✅ 正确：有 .vue 后缀
component: () => import('#/views/sys/user/index.vue');

// ❌ 错误：无 .vue 后缀
component: () => import('#/views/sys/user/index');
```

---

## 常用图标

```
ant-design:user-outlined           # 用户
ant-design:team-outlined           # 团队/部门
ant-design:setting-outlined        # 设置
ant-design:database-outlined       # 数据库/字典
ant-design:form-outlined           # 表单
ant-design:table-outlined          # 表格
ant-design:lock-outlined           # 权限/角色
ant-design:menu-outlined           # 菜单
ant-design:bell-outlined           # 消息
ant-design:file-text-outlined      # 日志
```

---

## 排序规范

```typescript
// order 数值越小，越靠前
meta: {
  order: 10,   // 第一个
  order: 20,   // 第二个
  order: 30,   // 第三个
}
```

---

> 💡 **提示**：更多关于 Vben5 路由配置的详细说明，可参考项目规则文档 `rule/route-standards.md`。
