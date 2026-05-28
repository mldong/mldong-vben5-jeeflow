# 用户选择组件测试用例

## 模块路径

`/sys/dept/index`（部门管理中测试用户选择组件）

## ⚠️ 权限兼容说明

### 两种用户选择模式

UserSelect 组件支持两种数据加载方式，根据用户权限自动选择：

| 模式 | 接口 | 数据格式 | 适用场景 |
| --- | --- | --- | --- |
| **抽屉模式** | `/sys/user/page` | 分页返回完整用户信息（包含 deptName 等） | 有 `sys:user:page` 权限的用户 |
| **下拉模式** | `/sys/user/select` | 非分页返回 `label/value/ext` 格式 | 无 `sys:user:page` 权限的用户 |

> **权限判断**：`useAccessStore().accessCodes.includes('sys:user:page')`

### 两种模式的接口参数

| 参数 | 抽屉模式 (`/sys/user/page`) | 下拉模式 (`/sys/user/select`) |
| --- | --- | --- |
| 部门筛选 | `m_t_IN_deptId`（关联查询） | `m_IN_deptId`（单表查询） |
| 关键字搜索 | `keywords` + `searchKeys` | `keywords` + `searchKeys` |
| 分页返回 | ✅ 返回 `recordCount` | ❌ 不返回分页字段 |

### `/sys/user/select` 接口返回格式

```json
{
  "label": "用户姓名",
  "value": "用户ID",
  "ext": {
    "realName": "用户姓名",
    "nickName": "昵称",
    "deptId": "部门ID"
  }
}
```

> **注意**：`extFieldNames` 只能返回单表数据，无法获取关联的 `deptName`。deptName 需要通过部门扁平化映射（deptIdMap）获取。

### 部门管理当前配置

部门管理当前使用 **UserSelect** 组件，配置了部门范围限定：

```typescript
// 部门负责人（多选）
{
  fieldName: 'leaderIdList',
  component: 'UserSelect',
  dependencies: {
    triggerFields: ['id'],
    componentProps(values: any) {
      if (values.id) {
        return {
          multiple: true,
          scope: 'currentAndParent',
          defaultDeptId: values.id,
        };
      }
      return {
        multiple: true,
        scope: 'currentAndParent',
        defaultParentDeptId: values.parentId,
      };
    },
  },
}

// 分管领导（单选）
{
  fieldName: 'mainLeaderId',
  component: 'UserSelect',
  dependencies: {
    triggerFields: ['id'],
    componentProps(values: any) {
      if (values.id) {
        return {
          multiple: false,
          scope: 'currentAndParent',
          defaultDeptId: values.id,
        };
      }
      return {
        multiple: false,
        scope: 'currentAndParent',
        defaultParentDeptId: values.parentId,
      };
    },
  },
}
```

### 下拉模式 deptName 映射

下拉模式下获取 deptName 的流程：
1. 加载 `/sys/dept/tree` 接口获取部门树
2. 扁平化处理生成 `deptIdMap`（id → name）
3. 从接口返回的 `ext.deptId` 映射获取 `deptName`

### 下拉模式末页检测

由于下拉接口不返回分页总数，使用「双空响应法」检测末页：
- 连续两次请求返回空数据，认为已到最后一页
- 隐藏分页器（`hideOnSinglePage: true`）

## 前置条件

- 已登录系统（使用 admin 账号）
- 测试环境**关闭图片验证码**

## ⚠️ 数据隔离规则

**重要：** E2E 测试必须遵循数据隔离规则，只操作自己创建的测试数据。

| 规则         | 说明                           |
| ------------ | ------------------------------ |
| 测试数据命名 | 所有测试数据必须以 `E2E_` 开头 |
| 删除权限     | **只能删除** `E2E_` 前缀的数据 |
| 编辑权限     | 优先编辑 `E2E_` 前缀的数据     |
| 查询定位     | 使用 `E2E_` 前缀在搜索框定位   |

### 测试数据准备

**前置条件**：确保用户表有足够测试数据

| 数据量 | 用途 |
|--------|------|
| >= 10 条 | 测试分页功能 |
| >= 2 页（每页 10 条） | 测试分页切换 |

如数据不足，需要先创建测试用户。

## 测试用例

### TC01: 抽屉模式 - 部门树筛选

> 测试抽屉模式下通过部门树筛选用户

**前置条件**：当前用户有 `sys:user:page` 权限

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 点击"部门负责人"字段，打开抽屉
4. 在左侧部门树中勾选某个部门
5. 验证右侧表格只显示该部门下的用户
6. 清空部门选择
7. 验证表格恢复显示所有用户

**验证点：**

- ✅ 部门树勾选后，表格数据按部门筛选
- ✅ 清空后数据恢复

---

### TC02: 抽屉模式 - 部门树搜索

> 测试部门树的搜索功能

**前置条件**：当前用户有 `sys:user:page` 权限

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 点击"部门负责人"字段，打开抽屉
4. 在部门搜索框输入部门名称关键字
5. 验证部门树自动展开并高亮匹配项

**验证点：**

- ✅ 搜索关键字后自动展开匹配的部门节点
- ✅ 匹配文字高亮显示

---

### TC03: 抽屉模式 - 用户搜索

> 测试用户的搜索功能

**前置条件**：当前用户有 `sys:user:page` 权限

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 点击"部门负责人"字段，打开抽屉
4. 在用户搜索框输入用户姓名/用户名关键字
5. 点击搜索按钮
6. 验证表格显示匹配的用户

**验证点：**

- ✅ 搜索后表格显示匹配的用户
- ✅ 支持按用户名或姓名搜索

---

### TC04: 抽屉模式 - 清除已选

> 测试清除已选用户功能

**前置条件**：当前用户有 `sys:user:page` 权限

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 点击"部门负责人"字段，打开抽屉
4. 在表格中选择多个用户
5. 验证已选用户显示在顶部标签区
6. 点击某个用户的关闭图标移除单个用户
7. 点击"清空"按钮移除所有用户

**验证点：**

- ✅ 单个移除功能正常
- ✅ 清空按钮移除所有已选

---

### TC05: 抽屉模式 - 分页切换

> 测试抽屉模式下的分页功能

**前置条件**：当前用户有 `sys:user:page` 权限，且用户数量 > 10

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 点击"部门负责人"字段，打开抽屉
4. 验证分页器显示总数
5. 切换到第二页
6. 验证表格显示第二页数据

**验证点：**

- ✅ 分页器显示总数
- ✅ 切换页码后数据正确更新

---

### TC06: 下拉模式 - 末页检测

> 测试下拉模式使用双空响应法检测末页

**前置条件**：当前用户**无** `sys:user:page` 权限

**步骤：**

1. 使用无权限账号登录（或通过 Mock 模拟无权限状态）
2. 导航到 `/sys/dept/index`
3. 点击"新增"按钮
4. 点击"部门负责人"字段，打开下拉（实际是弹窗模式）
5. 连续翻页直到数据为空
6. 验证分页器隐藏或显示"无更多数据"

**验证点：**

- ✅ 下拉模式可正常加载数据
- ✅ 末页检测逻辑正常

---

### TC07: 下拉模式 - 部门映射显示

> 测试下拉模式下 deptName 通过 deptIdMap 正确显示

**前置条件**：当前用户**无** `sys:user:page` 权限

**步骤：**

1. 使用无权限账号登录
2. 导航到 `/sys/dept/index`
3. 点击"新增"按钮
4. 点击"部门负责人"字段
5. 验证表格"所属部门"列正确显示部门名称

**验证点：**

- ✅ deptName 列正确显示（非空或"-"）
- ✅ 部门映射逻辑生效

---

### TC08: 回显功能 - 新增后回显

> 测试保存后已选用户正确回显

**前置条件**：TC01-TC05 测试数据存在

**步骤：**

1. 导航到 `/sys/dept/index`
2. 搜索并找到包含测试数据的部门
3. 点击"编辑"按钮
4. 验证"部门负责人"字段正确显示之前选择用户的姓名

**验证点：**

- ✅ 已选用户姓名正确回显
- ✅ 多选时显示多个 Tag

---

### TC09: 详情页回显

> 测试详情页正确显示用户信息

**前置条件**：TC01-TC08 测试数据存在

**步骤：**

1. 导航到 `/sys/dept/index`
2. 搜索并找到包含测试数据的部门
3. 点击"详情"按钮
4. 验证"部门负责人"和"分管领导"字段正确显示用户姓名

**验证点：**

- ✅ 详情页正确显示用户姓名（非 ID）
- ✅ View 组件正确渲染

---

### TC10: 编辑模式 - 默认部门勾选

> 测试编辑部门时 UserSelect 自动勾选当前部门及上级部门

**前置条件**：存在可编辑的部门，且该部门有上级部门

**步骤：**

1. 导航到 `/sys/dept/index`
2. 展开树形结构，找到有上级部门的子部门
3. 点击"编辑"按钮
4. 点击"分管领导"输入框，打开 UserSelect 抽屉
5. 检查左侧部门树的 checkbox 状态

**验证点：**

- ✅ 左侧部门树正确显示（宽度 260px，支持长部门名）
- ✅ 当前部门 checkbox 已勾选
- ✅ 当前部门的所有上级部门 checkbox 已勾选
- ✅ 右侧用户列表显示已选部门及上级部门的用户
- ✅ 控制台无 "Tree missing follow keys" 警告

---

### TC11: 编辑模式 - 多选部门负责人

> 测试编辑部门时部门负责人支持多选

**前置条件**：存在可编辑的部门

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击某个部门的"编辑"按钮
3. 点击"部门负责人"输入框，打开 UserSelect 抽屉
4. 验证部门树中当前部门及上级部门已默认勾选
5. 在用户列表中选择多个用户
6. 点击"确认"按钮
7. 验证表单中显示多个用户标签

**验证点：**

- ✅ 部门树默认勾选生效
- ✅ 可以选择多个用户
- ✅ 确认后显示多个用户标签

---

### TC12: 新增模式 - 默认父部门勾选

> 测试新增子部门时 UserSelect 自动勾选父部门及上级部门

**前置条件**：存在父部门

**步骤：**

1. 导航到 `/sys/dept/index`
2. 选择一个父部门
3. 点击"添加下级"按钮
4. 点击"分管领导"输入框，打开 UserSelect 抽屉
5. 检查左侧部门树的 checkbox 状态

**验证点：**

- ✅ 左侧部门树中父部门已默认勾选
- ✅ 父部门的所有上级部门已默认勾选
- ✅ 用户可手动取消勾选或勾选其他部门
- ✅ 切换部门后用户列表会更新

---

### TC13: 部门树宽度验证

> 验证部门树宽度足够显示长部门名称

**前置条件**：存在较长的部门名称（> 15 字符）

**步骤：**

1. 导航到 `/sys/dept/index`
2. 编辑一个部门
3. 打开 UserSelect 抽屉
4. 检查左侧部门树中长部门名是否完整显示（无省略）

**验证点：**

- ✅ 部门名称完整显示，未被截断
- ✅ 布局美观，无溢出现象

---

## 表单字段（从源码提取）

| 字段名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| name | Input | 是 | 部门名称 |
| code | Input | 是 | 唯一编码 |
| sort | InputNumber | 是 | 排序 |
| enabled | RadioGroup | 是 | 是否启用 |
| parentId | ApiTreeSelect | 否 | 所属上级 |
| leaderIdList | UserSelect | 否 | 部门负责人（多选，支持默认部门勾选） |
| mainLeaderId | UserSelect | 否 | 分管领导（单选，支持默认部门勾选） |
| remark | Textarea | 否 | 备注 |

## UserSelect 组件 Props

| Prop | 类型 | 说明 |
|------|------|------|
| `scope` | `'all' \| 'current' \| 'currentAndParent'` | 用户范围模式 |
| `defaultDeptId` | `number \| string` | 默认选中的部门ID（编辑模式） |
| `defaultParentDeptId` | `number \| string` | 父部门ID（新增模式） |
| `multiple` | `boolean` | 是否多选 |
| `api` | `string` | 自定义用户列表接口（后端按 sysUserPage 规范返回） |
| `params` | `Record<string, any>` | 自定义接口的静态参数 |
| `requestMethod` | `'get' \| 'post'` | 请求方法，默认 get |

## 自定义 API 使用示例

### 审批人选择

```typescript
{
  fieldName: 'approverId',
  component: 'UserSelect',
  componentProps: {
    title: '选择审批人',
    multiple: false,
    api: '/wf/process/approver/list',
    params: { bizType: 'leave' },
    requestMethod: 'post',
  },
}
```

**后端接口规范：**
```json
{
  "rows": [
    { "id": 1, "userName": "admin", "realName": "管理员" }
  ],
  "recordCount": 1
}
```

## UserSelect 组件（保留，待权限需求时启用）

| 字段名     | 类型      | 说明                                       |
| ---------- | --------- | ------------------------------------------ |
| UserSelect | 抽屉/弹窗 | 使用 /sys/user/page 接口，适合有权限的用户 |

## 测试数据

| 字段     | 值                          |
| -------- | --------------------------- |
| 部门名称 | `E2E_DEPT_USER_{timestamp}` |
| 唯一编码 | `E2E_DEPT_USER_{timestamp}` |
| 排序     | `100`                       |
| 是否启用 | 是                          |

## 更新记录

| 时间 | 更新内容 |
|------|---------|
| 2025-01-20 | 字段类型更新为 UserSelect；新增 TC10-TC13 测试用例覆盖默认部门勾选、部门树宽度等功能；添加 UserSelect Props 说明；部门树宽度调整为 260px |
