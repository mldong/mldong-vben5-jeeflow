# E2E 测试指南

> 本目录包含端到端自动化测试流程文档目录结构参考 `views/sys` 模块划分

## 目录结构

```
e2e/
├── README.md           # 本文件
├── login.md           # 登录测试
├── table-operations.md  # 表格操作通用指南（重要）
├── flows/            # 跨模块业务流程测试
│   └── rbac-permission.md  # RBAC权限完整链路测试
└── sys/
    ├── user/         # 用户管理
    │   ├── search.md      # 搜索测试
    │   └── crud.md        # 增删改查
    ├── role/         # 角色管理
    │   ├── list.md        # 列表测试
    │   ├── auth-menu.md   # 授权菜单
    │   └── auth-data.md   # 授权数据
    ├── dept/         # 部门管理
    │   └── crud.md        # 增删改查
    └── post/         # 岗位管理
        └── crud.md        # 增删改查
```

## 测试分类

| 类型         | 目录       | 说明           |
| ------------ | ---------- | -------------- |
| **基础测试** | `login.md` | 登录相关       |
| **单元测试** | `sys/`     | 按模块划分     |
| **流程测试** | `flows/`   | 跨模块业务流程 |

## 使用方式

1. 修改对应测试流程文档
2. 让 AI 执行测试：`"按 docs/src/e2e/sys/user/search.md 执行"`
3. 或执行完整模块：`"执行用户管理完整 E2E 测试"`

## 测试目标

| 版本           | 端口 | 默认 URL              |
| -------------- | ---- | --------------------- |
| web-antd       | 5666 | http://localhost:5666 |
| web-antdv-next | 5999 | http://localhost:5999 |
| web-tdesign    | 5888 | http://localhost:5888 |
| web-naive      | 5777 | http://localhost:5777 |

## 测试账号

- 用户名：superAdmin
- 密码：123456

## 常用路由

| 模块     | 路由             | 说明         |
| -------- | ---------------- | ------------ |
| 用户管理 | /sys/user/index  | 列表页       |
| 角色管理 | /sys/role/index  | 列表页       |
| 部门管理 | /sys/dept/index  | 列表页       |
| 岗位管理 | /sys/post/index  | 列表页       |
| 菜单管理 | /sys/menu/index  | 列表页       |
| 字典管理 | /sys/dict/index  | 列表页       |
| 在线用户 | /sys/user/online | 在线用户列表 |

## 元素定位方式

| 方式         | 示例                                    |
| ------------ | --------------------------------------- |
| 按角色和名称 | `getByRole('button', { name: '登录' })` |
| 按文本内容   | `getByText('新增')`                     |
| 按占位符     | `getByPlaceholder('请输入用户名')`      |
| 按标签       | `getByLabel('用户名')`                  |

## 验证点格式

```
验证：{预期结果}
例如：
验证：页面显示"登录成功"
验证：表格行数为3
验证：URL包含"/user/index"
```
