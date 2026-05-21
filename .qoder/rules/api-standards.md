---
trigger: glob
glob: src/api/**/*.ts
---

# API 接口规范

> 统一 API 文件的编写规范

## 📁 文件位置

```
src/api/
├── sys/              # 系统模块
│   ├── user.ts
│   ├── role.ts
│   ├── menu.ts
│   └── dict.ts
├── biz/              # 业务模块
│   ├── recognition.ts
│   └── order.ts
└── request.ts        # 请求客户端
```

## 📝 文件结构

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
/**
 * 修改角色
 * @param data 参数
 */
export async function sysRoleUpdate(data: any) {
  return requestClient.post('/sys/role/update', data);
}
/**
 * 删除角色
 * @param data 参数
 */
export async function sysRoleRemove(data: any) {
  return requestClient.post('/sys/role/remove', data);
}
/**
 * 角色详情
 * @param data 参数
 */
export async function sysRoleDetail(data: any) {
  return requestClient.post('/sys/role/detail', data);
}
/**
 * 给角色授权数据权限
 * @param data 参数
 */
export async function grantDataScope(data: any) {
  return requestClient.post('/sys/role/grantDataScope', data);
}
```

## 🎯 核心规则

### 1. 参数统一

```typescript
// ✅ 正确：统一使用 data: any
export async function sysRolePage(data: any) {
  return requestClient.post<any>('/sys/role/page', data);
}

// ❌ 错误：使用其他参数名
export async function sysRolePage(params: any) {}
export async function sysRoleDetail(id: number) {}
export async function sysRoleRemove(ids: number[]) {}
```

### 2. 请求方式

```typescript
// ✅ 正确：统一使用 POST
export async function sysRolePage(data: any) {
  return requestClient.post<any>('/sys/role/page', data);
}

// ❌ 错误：使用 GET
export async function sysRolePage(params: any) {
  return requestClient.get('/sys/role/page', { params });
}
```

### 3. 注释格式

```typescript
// ✅ 正确：使用 JSDoc 注释
/**
 * 分页查询角色列表
 * @param data
 */
export async function sysRolePage(data: any) {}

// ❌ 错误：使用单行注释
// 分页查询角色列表
export async function sysRolePage(data: any) {}
```

### 4. 函数间距

```typescript
// ✅ 正确：函数之间无空行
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

// ❌ 错误：函数之间有空行
export async function sysRolePage(data: any) {
  return requestClient.post<any>('/sys/role/page', data);
}

export async function sysRoleSave(data: any) {
  return requestClient.post('/sys/role/save', data);
}
```

### 5. 列表查询返回值

```typescript
// ✅ 正确：列表查询使用 post<any>
export async function sysRolePage(data: any) {
  return requestClient.post<any>('/sys/role/page', data);
}

// ✅ 正确：其他操作使用 post
export async function sysRoleSave(data: any) {
  return requestClient.post('/sys/role/save', data);
}
```

## 📋 命名规范

### 标准 CRUD 操作

```typescript
// 分页查询：{module}{Entity}Page
export async function sysRolePage(data: any) {}
export async function sysUserPage(data: any) {}
export async function devSchemaPage(data: any) {}

// 新增：{module}{Entity}Save
export async function sysRoleSave(data: any) {}
export async function sysUserSave(data: any) {}

// 修改：{module}{Entity}Update
export async function sysRoleUpdate(data: any) {}
export async function sysUserUpdate(data: any) {}

// 删除：{module}{Entity}Remove
export async function sysRoleRemove(data: any) {}
export async function sysUserRemove(data: any) {}

// 详情：{module}{Entity}Detail
export async function sysRoleDetail(data: any) {}
export async function sysUserDetail(data: any) {}
```

### 特殊操作

```typescript
// ✅ 正确：无模块前缀，驼峰命名
export async function grantDataScope(data: any) {}
export async function resetPassword(data: any) {}
export async function batchImport(data: any) {}

// ❌ 错误：带模块前缀
export async function sysRoleGrantDataScope(data: any) {}
export async function sysUserResetPassword(data: any) {}
```

## 🌐 接口地址规范

### 标准 CRUD

```
/{module}/{entity}/{action}

示例：
/sys/role/page          # 分页查询
/sys/role/save          # 新增
/sys/role/update        # 修改
/sys/role/remove        # 删除
/sys/role/detail        # 详情
```

### 特殊操作

```
/{module}/{entity}/{camelCaseAction}

示例：
/sys/role/grantDataScope     # 授权数据权限
/sys/user/resetPassword      # 重置密码
/sys/dict/batchImport        # 批量导入
```

**规则**：

- action 使用小写（标准 CRUD）
- action 使用驼峰（特殊操作）

## 📊 完整示例

### sys/role.ts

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
/**
 * 修改角色
 * @param data 参数
 */
export async function sysRoleUpdate(data: any) {
  return requestClient.post('/sys/role/update', data);
}
/**
 * 删除角色
 * @param data 参数
 */
export async function sysRoleRemove(data: any) {
  return requestClient.post('/sys/role/remove', data);
}
/**
 * 角色详情
 * @param data 参数
 */
export async function sysRoleDetail(data: any) {
  return requestClient.post('/sys/role/detail', data);
}
/**
 * 给角色授权数据权限
 * @param data 参数
 */
export async function grantDataScope(data: any) {
  return requestClient.post('/sys/role/grantDataScope', data);
}
```

## 📦 后端响应规范

### 统一响应包裹

后端所有接口返回统一结构 `{ code, msg, data }`，`requestClient` 内置拦截器自动解包 `data`，因此 API 函数直接返回 `data` 内容。

### 分页接口（解包后）

```typescript
{
  rows: [              // 数据列表（注意不是 records/data/list）
    { id: 1, name: 'xxx', ... }
  ],
  recordCount: 100,    // 总记录数（注意不是 total）
  totalPage: 10,       // 总页数
  pageSize: 10,        // 每页条数
  pageNum: 1,          // 当前页
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `rows` | Array | 数据列表 |
| `recordCount` | number | 总记录数 |
| `totalPage` | number | 总页数 |
| `pageSize` | number | 每页条数 |
| `pageNum` | number | 当前页 |

### 其他接口（解包后）

```typescript
// 提交类（新增/修改/删除）：返回空对象或含 id
{}
// 或
{ id: 1 }

// 单条记录：返回对象
{ id: 1, name: 'xxx', ... }

// 多条记录：返回数组
[{ id: 1, ... }, { id: 2, ... }]
```

## ✅ 检查清单

编写 API 文件时，检查以下项：

- [ ] 参数统一使用 `data: any`
- [ ] 请求方式统一使用 POST
- [ ] 注释使用 JSDoc 格式
- [ ] 函数之间无空行
- [ ] 列表查询使用 `post<any>`
- [ ] 其他操作使用 `post`
- [ ] 函数命名符合规范（PascalCase）
- [ ] 接口地址符合规范
- [ ] 消费分页接口时使用 `result.rows` 和 `result.recordCount`（非 `records`/`data`/`total`）
