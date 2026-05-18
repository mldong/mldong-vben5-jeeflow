---
trigger: glob
glob: src/router/**/*.ts
---

# 路由配置规范

> 前端路由配置和菜单同步规范

## 📁 文件位置

```
src/router/routes/modules/
├── sys.ts              # 系统模块路由
├── dev.ts              # 开发模块路由
└── biz.ts              # 业务模块路由
```

## 🎯 路由模式

### 前端模式 vs 后端模式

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

## 📝 路由配置结构

### 一级菜单（布局）

```typescript
{
  meta: {
    icon: 'ant-design:setting-outlined',
    title: '系统设置',
    order: 100,
    perms: ['admin'],
    component: 'BasicLayout',
  },
  name: 'sys',
  path: '/sys',
  component: BasicLayout,
  children: [
    // 二级菜单
  ],
}
```

### 二级菜单（页面）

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
      'sys:user:detail': '查看详情',
      'sys:user:save': '添加用户',
      'sys:user:update': '修改用户',
      'sys:user:remove': '删除用户',
    },
  },
  name: 'sys:user',
  path: '/sys/user/index',
  component: () => import('#/views/sys/user/index.vue'),
}
```

## 🏷️ 命名规范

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

## 🔑 权限码配置

### perms（菜单权限）

```typescript
perms: ['admin', 'sys:user'];
```

**规则**：

- `'admin'`：超级管理员权限
- `'sys:user'`：具体菜单权限码

### btns（按钮权限）

```typescript
btns: {
  'sys:user:page': '分页查询用户',
  'sys:user:detail': '查看详情',
  'sys:user:save': '添加用户',
  'sys:user:update': '修改用户',
  'sys:user:remove': '删除用户',
}
```

**规则**：

- key：按钮权限码
- value：按钮说明

### 按钮类型转换

```typescript
btns: {
  'sys:user:save': '添加用户'        // → type=4 (按钮权限)
  'btn:custom:action': '自定义操作'  // → type=3 (自定义按钮)
}
```

## 🔄 同步菜单

### 为什么需要同步？

`meta.component` 和 `meta.btns` 的设计目的：**方便同步菜单到后端**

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

### 操作步骤

1. 进入：**系统设置 → 菜单管理 → 前端路由**
2. 点击：**同步前端路由** 按钮
3. 确认同步：系统会将前端路由配置同步到菜单管理
4. 验证结果：在菜单管理中查看新增的菜单和按钮权限
5. 配置权限：在角色管理中为角色分配菜单和按钮权限

### ⚠️ 重要提醒

**新增/修改路由后，必须同步菜单！**

否则：

- ❌ 角色管理中看不到新菜单
- ❌ 无法为角色分配权限
- ❌ 按钮权限不生效

## 🚫 忽略同步的路由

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

## 📊 完整示例

### 部门管理路由

```typescript
{
  meta: {
    icon: 'ant-design:team-outlined',
    title: '部门管理',
    order: 30,
    perms: ['admin', 'sys:dept'],
    component: '/sys/dept/index',
    btns: {
      'sys:dept:page': '分页查询部门',
      'sys:dept:tree': '查询部门树',
      'sys:dept:save': '添加部门',
      'sys:dept:update': '修改部门',
      'sys:dept:remove': '删除部门',
    },
  },
  name: 'sys:dept',
  path: '/sys/dept/index',
  component: () => import('#/views/sys/dept/index.vue'),
}
```

## 🎨 常用图标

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

## 📋 排序规范

```typescript
// order 数值越小，越靠前
meta: {
  order: 10,   // 第一个
  order: 20,   // 第二个
  order: 30,   // 第三个
}
```

## ✅ 检查清单

添加新路由时，检查以下项：

- [ ] name 使用冒号分隔
- [ ] path 使用斜杠 + kebab-case
- [ ] meta.component 无 .vue 后缀
- [ ] component 有 .vue 后缀
- [ ] perms 配置正确
- [ ] btns 配置完整
- [ ] order 设置合理
- [ ] icon 选择合适
- [ ] 同步菜单到后端
