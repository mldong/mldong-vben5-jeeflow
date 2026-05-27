---
name: e2e-test
description: E2E 测试执行器。使用 Playwright MCP 执行端到端测试，只维护用例文档和 MCP 测试报告，不生成 Playwright 脚本。
---

# E2E 测试执行器

## 工作目录

项目根目录（由 Qoder 自动确定）

## 测试资产结构

```
__tests__/
├── config.ts           # 测试配置（URL、账号等）
├── selectors/          # 选择器规范
│   ├── index.ts
│   └── antd.ts
├── cases/              # 测试用例文档
│   ├── sys/            # 模块测试用例
│   │   └── {module}/
│   │       ├── test-case.md           # 原始用例（框架无关）
│   │       └── test-case.{app}.md    # 框架专属用例
│   └── flows/          # 流程测试用例（跨模块）
│       └── {流程名}/
│           ├── {流程名}.md             # 原始用例
│           └── {流程名}.{app}.md       # 框架专属用例
└── reports/            # 测试报告（独立目录）
    └── {prefix}-{module}-{app}.md    # 按模块+app 隔离报告
```

**重要说明**：
- `test-case.md` 是原始用例，**只包含测试步骤、验证点、表单字段**，与 UI 框架无关
- `test-case.{app}.md` 是框架专属用例，**包含 MCP 命令**，由原始用例生成
- `reports/` 目录存放测试报告，与用例文档分离
- 如果原始用例不存在，则**必须先分析源码再生成**

## 模块前缀规范

与 views/ 和 api/ 目录保持一致：

| 前缀 | 模块 | 示例 |
|------|------|------|
| `sys/` | 系统管理 | sys/post, sys/role, sys/user |
| `dev/` | 开发工具 | dev/schema-field |
| `wf/` | 工作流 | wf/process |
| `biz/` | 业务模块 | biz/xxx |

## 流程测试（跨模块综合测试）

### 什么是流程测试

流程测试（Flows）用于测试**跨多个模块的综合业务链路**，例如：

| 流程名称 | 涉及模块 | 说明 |
|----------|----------|------|
| RBAC 权限流程 | 用户 → 角色 → 菜单 | 验证权限完整链路 |
| 请假审批流程 | 发起 → 审批 → 归档 | 验证工作流链路 |
| 订单履约流程 | 下单 → 支付 → 发货 → 收货 | 验证订单全链路 |

### 流程测试 vs 模块测试

| 维度 | 模块测试 | 流程测试 |
|------|----------|----------|
| 测试目标 | 单个模块功能 | 跨模块业务链路 |
| 用例命名 | `test-case.md` | `{流程名}.md` |
| 执行顺序 | 用例间无依赖 | **严格按阶段顺序** |
| 数据清理 | 用例内自清理 | 流程末尾统一清理 |

### 流程测试用例结构

```
__tests__/cases/flows/
├── rbac-permission/            # RBAC 权限完整链路
│   ├── rbac-permission.md     # 原始用例
│   └── rbac-permission.web-antd.md  # web-antd 专属用例
├── leave-approval/            # 请假审批流程
│   ├── leave-approval.md
│   └── leave-approval.{app}.md
└── {业务场景}/
    ├── {流程名}.md
    └── {流程名}.{app}.md
```

**流程测试用例模板：**

```markdown
# {流程名称}

> 测试目的：一句话描述测试目标

## 测试目的

验证 {业务场景} 的完整链路：
1. 步骤1
2. 步骤2
3. 步骤3

## 前提条件

- 已登录系统（使用 admin/superAdmin）
- 测试服务器运行中

## 测试步骤

### 阶段一：准备阶段

#### 1.1 创建测试数据 A
...

#### 1.2 创建测试数据 B
...

### 阶段二：业务配置

#### 2.1 配置关联关系
...

### 阶段三：验证阶段

#### 3.1 验证结果 A
...

#### 3.2 验证结果 B
...

### 阶段四：清理

#### 4.1 重新登录管理员
...

#### 4.2 删除测试数据
...

## 测试数据汇总

| 类型 | 名称 | 标识 |
|------|------|------|
| 用户 | E2E_TEST_USER_{ts} | - |
| 角色 | E2E_TEST_角色_{ts} | E2E_ROLE_{ts} |

## 注意事项

- 测试顺序必须**严格按照阶段执行**
- 每个阶段验证通过后再进行下一阶段
- 清理阶段必须执行，避免产生脏数据
```

### 流程测试执行要点

1. **严格按阶段顺序执行**：准备 → 配置 → 验证 → 清理
2. **阶段内验证**：每个子步骤完成后立即验证
3. **数据隔离**：所有测试数据必须以 `E2E_` 开头
4. **账号切换**：涉及权限验证时，需要**退出登录并切换账号**
5. **统一清理**：流程结束后统一清理所有测试数据

## 测试数据隔离规范

### 核心原则

**每条测试用例必须能独立运行，创建和删除自己的测试数据。**

### 数据命名规则

```
{前缀}_{业务标识}_{timestamp}
```

示例：
- 岗位：`E2E_POST_{timestamp}` → `E2E_POST_1716789000`
- 角色：`E2E_ROLE_{timestamp}` → `E2E_ROLE_1716789000`
- 用户：`E2E_USER_{timestamp}` → `E2E_USER_1716789000`

### 用例依赖约束

| 用例类型 | 数据来源 | 定位方式 |
|----------|----------|----------|
| 新增 | 自己创建 | - |
| 编辑 | **必须先搜索自己创建的** | 使用搜索功能定位 |
| 删除 | **必须先搜索自己创建的** | 使用搜索功能定位 |
| 详情 | **必须先搜索自己创建的** | 使用搜索功能定位 |

### 用例结构模板

```markdown
### TC01: 新增岗位

**步骤：**
1. 导航到 `/sys/post/index`
2. 点击"新增"按钮
3. 填写表单：
   - 岗位名称：`E2E_POST_{timestamp}`
   - 岗位编码：`E2E_POST_{timestamp}`
4. 点击"确认"按钮

**验证点：**
- ✅ 显示"保存成功"提示
- ✅ 新岗位出现在列表中

---

### TC02: 编辑岗位

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/post/index`
2. 在**岗位名称**搜索框输入 `E2E_POST_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击"编辑"按钮
5. 修改岗位名称为：`E2E_POST_EDITED_{timestamp}`
6. 点击"确认"

**验证点：**
- ✅ 显示"保存成功"提示
- ✅ 岗位名称已更新

---

### TC05: 删除岗位

**前置条件：** TC02 已执行

**步骤：**
1. 导航到 `/sys/post/index`
2. 在**岗位名称**搜索框输入 `E2E_POST_EDITED_{TC02的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击"删除"按钮
5. 点击"确认"

**验证点：**
- ✅ 显示"删除成功"提示
- ✅ 岗位从列表消失
```

### 禁止事项

❌ **禁止**：假设数据存在，直接编辑/删除第 N 行
❌ **禁止**：跨用例依赖，不说明前置条件
❌ **禁止**：使用固定数据（如 `test_post_001`）

✅ **必须**：先搜索自己创建的带时间戳的数据

## 执行流程

### 1. 解析模块名

用户输入 → 映射到用例目录：

| 输入 | 路径 |
|------|------|
| 岗位/岗位管理 | `cases/sys/post/` |
| 角色/角色管理 | `cases/sys/role/` |
| 用户/用户管理 | `cases/sys/user/` |
| 部门/部门管理 | `cases/sys/dept/` |

### 2. 确定当前 App

从 `__tests__/config.ts` 读取当前激活的 app（如 `web-antd`）

### 3. 分析源码（关键步骤）

**⚠️ 必须先分析源码再生成用例，否则功能会遗漏！**

分析范围：

```
apps/{app}/src/views/{prefix}/{module}/
├── index.vue              # 主页面（表格、操作按钮）
├── form.vue               # 表单弹窗
├── detail.vue             # 详情弹窗
└── schemas/
    └── index.ts          # 表单字段定义
```

**必须提取的信息：**

| 信息类型 | 来源 | 说明 |
|----------|------|------|
| 路由路径 | index.vue | 用于导航 |
| 表格列 | gridSchemas.columns | 了解有哪些列 |
| 操作按钮 | #ACTION slot | 编辑、删除、详情等 |
| 表单字段 | formSchemas.schema | 字段名、类型、必填 |
| 搜索表单 | searchSchemas | 搜索字段 |
| 工具栏按钮 | toolbarConfig | 新增、展开等 |
| 树形结构 | treeConfig | 树形表格特有 |

**示例分析（部门管理）：**

```typescript
// index.vue 分析结果
{
  路由: '/sys/dept/index',
  表格: { 列: ['name', 'code', 'sort'], 操作: ['详情', '编辑', '上移', '下移', '添加下级', '删除'] },
  工具栏: ['新增', '展开', '折叠', '自动调整排序'],
  树形: true,
}

// form.vue 分析结果
{
  表单字段: ['name', 'code', 'sort', 'enabled', 'parentId', 'leaderIdList', 'mainLeaderId', 'remark']
}
```

### 4. 判断用例文件存在性

```
if (原始用例不存在) {
  # 生成原始用例（基于源码分析结果）
  创建 test-case.md
}

if (框架专属用例不存在) {
  # 生成框架专属用例
  基于 test-case.md 生成 test-case.{app}.md
}
```

### 5. 执行 MCP 测试

使用框架专属用例 `test-case.{app}.md` 中的 MCP 命令执行测试。

使用 Playwright MCP 工具执行测试。用例文档中应包含 MCP 命令模板。

**MCP 工具列表：**

| 工具 | 用途 |
|------|------|
| `browser_navigate` | 导航到页面 |
| `browser_snapshot` | 查看页面结构（ARIA 快照） |
| `browser_click` | 点击元素 |
| `browser_type` | 输入文本 |
| `browser_fill_form` | 填充表单 |
| `browser_press_key` | 按键（如 Escape 关闭弹窗） |
| `browser_take_screenshot` | 截图 |
| `browser_handle_dialog` | 处理确认弹窗 |

**MCP 命令格式：**

```bash
# 格式
browser_navigate: url={url}
browser_click: target={selector}
browser_type: target={selector} text={text}

# 示例
browser_navigate: http://localhost:5666/auth/login
browser_type: target=input[name="userName"] text=admin
browser_click: target=text=登录
```

### 6. 测试报告

测试报告**必须**放在独立目录 `__tests__/reports/`，与用例文档分离。

**报告文件命名**：`{模块}-{app}.md`，如 `sys-dept-web-antd.md`

**报告内容模板：**

```markdown
# {模块名称} E2E 测试报告

## 测试环境

- App: {app}
- 执行时间: {timestamp}
- 执行人: MCP

## 执行结果

| 用例 | 结果 | 问题 |
|------|------|------|
| TC01 新增 | ✅ | - |
| TC02 编辑 | ✅ | - |
| TC03 详情 | ✅ | - |
| TC04 删除（取消） | ✅ | - |
| TC05 删除（确认） | ✅ | - |

## 问题记录

| # | 用例 | 问题描述 | 解决方案 | 状态 |
|---|------|----------|----------|------|
| 1 | TC06 | 搜索框选择器失败 | 需使用 name 属性定位 | 🔧 修复中 |

## 遗留问题

- ...
```

**报告用途**：后续 AI 会话读取报告，定位并解决问题。

## 选择器规范

### Ant Design（Vben5 专用）

```typescript
// Modal 按钮（注意空格 "确 认"）
confirm: 'button:has-text("确 认")'
cancel: 'button:has-text("取 消")'

// 表单
textbox: (name) => `getByRole('textbox', {name: '${name}'})`
combobox: (name) => `getByRole('combobox', {name: '${name}'})`

// 表格行操作
rowButton: (text, btn) =>
  `getByRole('row').filter({hasText: '${text}'}).getByRole('button', {name: '${btn}'})`

// 下拉选择
dropdown: '.ant-select-dropdown'
option: (text) => `.ant-select-dropdown >> text=${text}`
```

## 注意事项

1. **Vben Modal 按钮空格**：确认按钮文本 `"确 认"` 包含空格
2. **表格行操作**：使用链式 `getByRole('row').filter({hasText: 'xxx'})`
3. **下拉选择**：先点击 combobox，再在下拉面板选择
4. **测试数据**：使用时间戳保证唯一性

## 相关文件

- 选择器规范：`__tests__/selectors/antd.ts`
- 测试配置：`__tests__/config.ts`
- 公共函数：`__tests__/common/auth.ts`
- 已有用例：`__tests__/cases/sys/{post,role,user,dept}/`
