---
trigger: glob
glob: "__tests__/**/*.{md,ts}"
---

# E2E 测试用例规范

> E2E 端到端测试用例编写规范，适用于 Playwright MCP 自动化测试

## 📋 规范索引

| 规范类型 | 说明 |
| --- | --- |
| **数据隔离规范** | 每条用例独立管理自己的测试数据 |
| **用例命名规范** | 用例文件、脚本、测试数据的命名规则 |
| **用例结构规范** | 用例文档的标准结构 |

---

## 1️⃣ 数据隔离规范（核心）

> ⚠️ **核心原则**：每条测试用例必须能独立运行，创建和删除自己的测试数据。

### 1.1 禁止原则

- ❌ **禁止**依赖其他用例创建的数据
- ❌ **禁止**直接编辑/删除已存在的生产数据
- ❌ **禁止**假设数据库中有特定数据

### 1.2 数据命名规则

**格式**：`{前缀}_{业务标识}_{timestamp}`

| 字段 | 说明 | 示例 |
| --- | --- | --- |
| 前缀 | `E2E_` 表示自动化测试数据 | `E2E_` |
| 业务标识 | 业务模块标识（与菜单路由对应） | `POST`, `ROLE`, `USER` |
| timestamp | Unix 时间戳（秒级） | `1716789000` |

**示例**：

```
E2E_POST_1716789000      # 岗位管理测试数据
E2E_ROLE_1716789001      # 角色管理测试数据
E2E_USER_1716789002      # 用户管理测试数据
```

### 1.3 用例依赖约束

| 用例类型 | 数据来源 | 定位方式 |
| --- | --- | --- |
| **新增** | 自己创建 | 直接在表单中输入 |
| **编辑** | 必须先搜索自己创建的 | 使用搜索功能定位目标记录 |
| **删除** | 必须先搜索自己创建的 | 使用搜索功能定位目标记录 |
| **查询** | 可以使用模糊搜索 | 搜索包含特定标识的数据 |

### 1.4 编辑/删除用例标准流程

```
1. 导航到目标页面
2. 在搜索框输入自己创建的数据标识（E2E_XXX_timestamp）
3. 点击"查询"按钮
4. 等待搜索结果加载
5. 找到目标行，执行编辑/删除操作
```

**示例：编辑岗位用例**

```markdown
## TC02: 编辑岗位

**前置条件：** TC01 已执行，获得创建的岗位名称

**步骤：**
1. 导航到 `/sys/post/index`
2. 在**岗位名称**搜索框输入 `E2E_POST_1716789000`
3. 点击"查询"按钮
4. 等待搜索结果
5. 找到目标行，点击"编辑"按钮
6. 修改岗位名称为 `E2E_POST_1716789000_updated`
7. 点击"确认"按钮

**预期结果：**
- 岗位名称更新成功
```

### 1.5 数据清理

每条用例执行完毕后应清理自己创建的数据：

| 清理方式 | 说明 |
| --- | --- |
| **用例内清理** | 在用例末尾添加删除步骤 |
| **依赖清理** | 后续用例依赖前序用例清理 |
| **全局清理** | 测试框架提供 setup/teardown |

---

## 2️⃣ 用例命名规范

### 2.1 用例文件命名

**路径**：`__tests__/cases/{模块前缀}/{业务模块}/test-case.md`

**模块前缀**：

| 前缀 | 说明 | 示例 |
| --- | --- | --- |
| `sys/` | 系统管理模块 | `sys/user/`, `sys/role/`, `sys/post/` |
| `dev/` | 开发工具模块 | `dev/gen/`, `dev/doc/` |
| `wf/` | 工作流模块 | `wf/leave/`, `wf/approve/` |
| `biz/` | 业务模块 | `biz/order/`, `biz/product/` |

**示例**：

```
__tests__/cases/
├── sys/
│   ├── auth/test-case.md        # 登录/退出
│   ├── user/test-case.md       # 用户管理
│   ├── role/test-case.md       # 角色管理
│   └── post/test-case.md       # 岗位管理
├── dev/
│   └── gen/test-case.md        # 代码生成
└── biz/
    └── order/test-case.md      # 订单管理
```

### 2.2 用例编号规则

**格式**：`TC{序号}`

| 序号 | 用例类型 |
| --- | --- |
| `TC01` | 新增 |
| `TC02` | 编辑 |
| `TC03` | 删除 |
| `TC04` | 分页查询 |
| `TC05` | 条件查询 |

### 2.3 脚本文件命名

**路径**：`__tests__/scripts/{模块前缀}-{业务模块}.spec.ts`

**格式**：`{模块前缀}-{业务模块}.spec.ts`

**示例**：

```
__tests__/scripts/
├── sys-auth.spec.ts            # 登录/退出测试
├── sys-user.spec.ts            # 用户管理测试
├── sys-role.spec.ts            # 角色管理测试
└── sys-post.spec.ts            # 岗位管理测试
```

### 2.4 选择器文件命名

**路径**：`__tests__/selectors/{ui-framework}.ts`

**UI 框架对应**：

| UI 框架 | 文件 | 说明 |
| --- | --- | --- |
| Ant Design Vue | `antd.ts` | web-antd, web-antdv-next |
| Element Plus | `ele.ts` | web-ele |
| Naive UI | `naive.ts` | web-naive |

---

## 3️⃣ 用例结构规范

### 3.1 用例文档结构

```markdown
---
module: sys/post
title: 岗位管理测试用例
author: AI Assistant
created: 2026-05-26
---

# 岗位管理测试用例

## 用例列表

| 用例编号 | 用例名称 | 用例类型 | 优先级 |
| --- | --- | --- | --- |
| TC01 | 新增岗位 | 新增 | P0 |
| TC02 | 编辑岗位 | 编辑 | P0 |
| TC03 | 删除岗位 | 删除 | P0 |
| TC04 | 条件查询岗位 | 查询 | P1 |

---

## TC01: 新增岗位

**用例类型**：新增  
**优先级**：P0  
**前置条件**：已登录系统

### 测试步骤

1. 导航到 `/sys/post/index`
2. 点击"新增"按钮
3. 在表单中填写以下信息：
   - 岗位编码：`E2E_POST_{timestamp}`
   - 岗位名称：`E2E_测试岗位_{timestamp}`
4. 点击"确认"按钮

### 预期结果

- 岗位保存成功
- 列表中显示新创建的岗位

### 测试数据

- 岗位编码：`E2E_POST_1716789000`
- 岗位名称：`E2E_测试岗位_1716789000`

---

## TC02: 编辑岗位

**用例类型**：编辑  
**优先级**：P0  
**前置条件**：TC01 已执行

### 测试步骤

1. 导航到 `/sys/post/index`
2. 在**岗位名称**搜索框输入 `E2E_测试岗位_1716789000`
3. 点击"查询"按钮
4. 等待搜索结果
5. 找到目标行，点击"编辑"按钮
6. 修改岗位名称为 `E2E_测试岗位_updated`
7. 点击"确认"按钮

### 预期结果

- 岗位更新成功
- 列表中显示更新后的岗位名称

### 测试数据

- 原岗位名称：`E2E_测试岗位_1716789000`
- 新岗位名称：`E2E_测试岗位_updated`

---

## TC03: 删除岗位

**用例类型**：删除  
**优先级**：P0  
**前置条件**：TC01 已执行

### 测试步骤

1. 导航到 `/sys/post/index`
2. 在**岗位名称**搜索框输入 `E2E_测试岗位_updated`
3. 点击"查询"按钮
4. 等待搜索结果
5. 找到目标行，点击"删除"按钮
6. 在确认弹窗中点击"确认"按钮

### 预期结果

- 岗位删除成功
- 列表中不再显示该岗位

### 测试数据

- 岗位名称：`E2E_测试岗位_updated`
```

### 3.2 用例字段说明

| 字段 | 说明 | 必填 |
| --- | --- | --- |
| **用例编号** | TC + 序号 | ✅ |
| **用例名称** | 简洁描述 | ✅ |
| **用例类型** | 新增/编辑/删除/查询 | ✅ |
| **优先级** | P0/P1/P2 | ✅ |
| **前置条件** | 执行前需要满足的条件 | ✅ |
| **测试步骤** | 详细操作步骤 | ✅ |
| **预期结果** | 预期达到的效果 | ✅ |
| **测试数据** | 本用例使用的数据 | ✅ |

---

## 4️⃣ 选择器规范

### 4.1 选择器优先级

| 优先级 | 选择器类型 | 说明 |
| --- | --- | --- |
| 1 | `data-testid` | 专门为测试添加的属性 |
| 2 | `aria-label` | 无障碍标签 |
| 3 | `id` | 元素 ID |
| 4 | `role` | ARIA 角色 |
| 5 | `text` | 文本内容（精确匹配） |
| 6 | `class` | CSS 类名（慎用） |
| 7 | `xpath` | 绝对路径（最后手段） |

### 4.2 选择器命名规范

```typescript
// ✅ 正确：语义化命名
export const antdSelectors = {
  form: {
    submit: 'button:has-text("确 认")',  // 注意空格
    reset: 'button:has-text("重 置")',
  },
  table: {
    add: 'button:has-text("新 增")',
    edit: 'text=编辑',
    delete: 'text=删除',
  },
  search: {
    keyword: 'input[placeholder*="名称"]',
    search: 'button:has-text("查 询")',
  },
};

// ❌ 错误：模糊命名
export const selectors = {
  btn1: '.ant-btn-primary',
  input1: '.ant-input',
};
```

### 4.3 常见选择器模板

```typescript
// 表单选择器
const formSelectors = {
  input: (label: string) => `.ant-form-item:has(label:has-text("${label}")) input`,
  select: (label: string) => `.ant-form-item:has(label:has-text("${label}")) .ant-select`,
  datePicker: (label: string) => `.ant-form-item:has(label:has-text("${label}")) .ant-picker`,
};

// 表格选择器
const tableSelectors = {
  row: (index: number) => `.ant-table-tbody tr:nth-child(${index})`,
  cell: (row: number, col: number) => `.ant-table-tbody tr:nth-child(${row}) td:nth-child(${col})`,
  action: (row: number, action: string) =>
    `.ant-table-tbody tr:nth-child(${row}) button:has-text("${action}")`,
};

// 弹窗选择器
const modalSelectors = {
  confirm: '.ant-modal .ant-btn-primary:has-text("确 认")',
  cancel: '.ant-modal .ant-btn-default:has-text("取 消")',
};
```

---

## 5️⃣ 脚本编写规范

### 5.1 脚本结构

```typescript
import { test, expect } from '@playwright/test';
import { config } from '../config';
import { antdSelectors } from '../selectors/antd';

/**
 * 岗位管理测试
 */
describe('岗位管理', () => {
  const timestamp = Math.floor(Date.now() / 1000);
  const postName = `E2E_POST_${timestamp}`;

  test.beforeEach(async ({ page }) => {
    // 1. 登录
    await page.goto(config.apps.web-antd.baseUrl);
    await page.fill(antdSelectors.login.username, config.accounts.admin.username);
    await page.fill(antdSelectors.login.password, config.accounts.admin.password);
    await page.click(antdSelectors.login.submit);
    
    // 2. 等待页面加载
    await page.waitForURL('**/dashboard');
  });

  test.afterEach(async ({ page }) => {
    // 退出登录
    await page.keyboard.press('Alt+q');
    await page.waitForTimeout(500);
  });

  test('TC01: 新增岗位', async ({ page }) => {
    // 1. 导航到岗位管理页面
    await page.goto(`${config.apps.web-antd.baseUrl}/sys/post/index`);
    
    // 2. 点击新增按钮
    await page.click(antdSelectors.table.add);
    
    // 3. 填写表单
    await page.fill(antdSelectors.form.input('岗位编码'), `E2E_POST_${timestamp}`);
    await page.fill(antdSelectors.form.input('岗位名称'), postName);
    
    // 4. 提交
    await page.click(antdSelectors.form.submit);
    
    // 5. 验证
    await expect(page.locator(`text=${postName}`)).toBeVisible();
  });

  test('TC02: 编辑岗位', async ({ page }) => {
    // 1. 导航到岗位管理页面
    await page.goto(`${config.apps.web-antd.baseUrl}/sys/post/index`);
    
    // 2. 搜索自己创建的数据
    await page.fill(antdSelectors.search.keyword, postName);
    await page.click(antdSelectors.search.search);
    
    // 3. 等待搜索结果
    await page.waitForTimeout(1000);
    
    // 4. 点击编辑
    await page.click(antdSelectors.table.edit);
    
    // 5. 修改
    await page.fill(antdSelectors.form.input('岗位名称'), `${postName}_updated`);
    
    // 6. 提交
    await page.click(antdSelectors.form.submit);
  });

  test('TC03: 删除岗位', async ({ page }) => {
    // 1. 导航到岗位管理页面
    await page.goto(`${config.apps.web-antd.baseUrl}/sys/post/index`);
    
    // 2. 搜索自己创建的数据
    await page.fill(antdSelectors.search.keyword, `${postName}_updated`);
    await page.click(antdSelectors.search.search);
    
    // 3. 等待搜索结果
    await page.waitForTimeout(1000);
    
    // 4. 点击删除
    await page.click(antdSelectors.table.delete);
    
    // 5. 确认删除
    await page.click(antdSelectors.modal.confirm);
  });
});
```

### 5.2 脚本命名规范

| 规范 | 说明 |
| --- | --- |
| **describe 命名** | 使用中文描述业务模块 |
| **test 命名** | 使用 `TC{编号}: {用例名称}` 格式 |
| **变量命名** | 使用 camelCase，如 `postName`, `roleCode` |
| **常量命名** | 使用 UPPER_SNAKE_CASE，如 `BASE_URL` |
| **选择器变量** | 使用 camelCase，如 `loginSubmit` |

---

## 6️⃣ 配置规范

### 6.1 配置文件结构

```typescript
// __tests__/config.ts
export type AppKey = 'web-antd' | 'web-antdv-next' | 'web-ele' | 'web-naive';
export type UiFramework = 'antd' | 'element-plus' | 'naive-ui';

export interface AccountConfig {
  username: string;
  password: string;
}

export interface AppConfig {
  name: string;
  baseUrl: string;
  uiFramework: UiFramework;
}

export const config: {
  app: AppKey;
  apps: Record<AppKey, AppConfig>;
  accounts: Record<string, AccountConfig>;
  modules: Record<string, string>;
} = {
  app: 'web-antd',
  apps: {
    'web-antd': {
      name: 'Ant Design Vue',
      baseUrl: 'http://localhost:5173',
      uiFramework: 'antd',
    },
    // ... 其他应用
  },
  accounts: {
    admin: {
      username: 'admin',
      password: '123456',
    },
    superAdmin: {
      username: 'superAdmin',
      password: '123456',
    },
  },
  modules: {
    auth: '/login',
    post: '/sys/post/index',
    role: '/sys/role/index',
    user: '/sys/user/index',
  },
};
```

### 6.2 环境变量配置

```bash
# .env.test
E2E_BASE_URL=http://localhost:5173
E2E_ADMIN_USERNAME=admin
E2E_ADMIN_PASSWORD=123456
E2E_HEADLESS=true
```

---

## 📝 总结

| 规范类型 | 核心要点 |
| --- | --- |
| **数据隔离** | 每用例创建/管理自己的数据，禁止依赖其他用例 |
| **命名规范** | 统一使用 kebab-case，测试数据加 `E2E_` 前缀 |
| **用例结构** | 包含用例编号、类型、步骤、预期结果、测试数据 |
| **选择器** | 语义化命名，优先使用 data-testid/aria-label |
| **脚本** | 模块化组织，遵循 Playwright 最佳实践 |

---

**最后更新**: 2026-05-26  
**维护者**: AI Assistant
