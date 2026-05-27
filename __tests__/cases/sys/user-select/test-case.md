# 用户选择组件测试用例

## 模块路径

`/sys/dept/index`（部门管理中测试用户选择组件）

## ⚠️ 权限兼容说明

### 两种用户选择模式

UserSelect 组件支持两种数据加载方式，根据用户权限选择：

| 模式 | 接口 | 数据格式 | 适用场景 |
| --- | --- | --- | --- |
| **抽屉模式** | `/sys/user/page` | 分页返回完整用户信息（包含 deptName 等） | 有 page 接口权限的用户 |
| **下拉模式** | `/sys/user/select` | 非分页返回 `label/value/ext` 格式 | 无 page 权限的用户 |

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

> **注意**：`ext` 字段中返回的是 `deptId` 而不是 `deptName`，需要在 extFieldNames 中指定需要的字段。

### Schema 配置示例

```typescript
// 方式1：抽屉选择（有 page 权限）
{
  component: 'UserSelect',
  componentProps: {
    openType: 'drawer',
    multiple: true
  }
}

// 方式2：下拉选择（无 page 权限，使用 /sys/user/select）
{
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    labelField: 'realName',
    extFieldNames: 'realName,nickName',
    params: { status: 1 },
    mode: 'multiple'
  }
}
```

### 部门管理当前配置

部门管理当前使用 **ApiSelect** + `/sys/user/select` 接口：

```typescript
// 部门负责人（多选）
{
  fieldName: 'leaderIdList',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    labelField: 'realName',
    extFieldNames: 'realName,nickName',
    mode: 'multiple',
    showArrow: true
  }
}

// 分管领导（单选）
{
  fieldName: 'mainLeaderId',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    labelField: 'realName',
    extFieldNames: 'realName,nickName',
    mode: 'single',
    showArrow: true
  }
}
```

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

## 测试用例

### TC01: 新增部门（带用户选择-多选）

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 填写表单：
   - 部门名称：`E2E_DEPT_USER_{timestamp}`
   - 唯一编码：`E2E_DEPT_USER_{timestamp}`
   - 排序：`100`
4. 在"部门负责人"下拉框中点击打开下拉
5. 验证下拉列表正常加载
6. 选择多个用户（多选模式）
7. 验证已选用户显示在下拉框中（显示姓名标签）
8. 点击"确认"按钮保存

**验证点：**

- ✅ 下拉列表正常加载
- ✅ 可多选用户
- ✅ 已选用户姓名正确回显（显示 Tag）
- ✅ 显示"保存成功"提示

---

### TC02: 编辑部门（带用户选择-单选）

**前置条件：** TC01 已执行

**步骤：**

1. 导航到 `/sys/dept/index`
2. 找到 TC01 创建的部门
3. 点击"编辑"按钮
4. 在"分管领导"下拉框中点击打开下拉
5. 验证下拉列表正常加载
6. 选择单个用户（单选模式）
7. 验证已选用户显示在下拉框中
8. 点击"确认"按钮保存

**验证点：**

- ✅ 单选模式下只能选择一个用户
- ✅ 已选用户姓名正确回显
- ✅ 显示"保存成功"提示

---

### TC03: UserSelect 抽屉模式测试（需配置 mode=drawer）

> 当用户有 `/sys/user/page` 接口权限时，可配置 UserSelect 为抽屉模式

**前置条件：** UserSelect 组件配置 `openType: 'drawer'`

**步骤：**

1. 导航到 `/sys/dept/index`
2. 点击"新增"按钮
3. 点击用户选择字段
4. 验证抽屉模式正常打开
5. 在抽屉中选择用户
6. 确认选择

**验证点：**

- ✅ 抽屉模式正常打开和关闭
- ✅ 抽屉内左侧部门树可筛选
- ✅ 抽屉内右侧表格可选择用户

---

### TC04: 查看部门详情（验证用户姓名回显）

**前置条件：** TC01 已执行，部门已保存包含用户选择

**步骤：**

1. 导航到 `/sys/dept/index`
2. 找到 TC01 创建的部门
3. 点击"详情"按钮
4. 在详情弹窗中查看"部门负责人"和"分管领导"字段

**验证点：**

- ✅ 部门负责人字段正确显示用户姓名（非用户ID）
- ✅ 分管领导字段正确显示用户姓名（非用户ID）
- ✅ 多选用户时显示多个用户姓名（Tag 列表）
- ✅ View 组件正确加载并显示用户信息

---

### TC05: 编辑后再查看详情（验证数据一致性）

**前置条件：** TC01、TC02 已执行

**步骤：**

1. 导航到 `/sys/dept/index`
2. 找到 TC01 创建的部门
3. 点击"编辑"按钮
4. 修改"部门负责人"，重新选择用户
5. 点击"确认"保存
6. 点击"详情"按钮

**验证点：**

- ✅ 修改后的用户姓名正确回显
- ✅ 详情页显示的用户与编辑时选择的一致

---

### TC06: 清除用户选择

**前置条件：** TC01 已执行

**步骤：**

1. 导航到 `/sys/dept/index`
2. 找到 TC01 创建的部门
3. 点击"编辑"按钮
4. 点击"部门负责人"字段的清除按钮
5. 点击"确认"保存

**验证点：**

- ✅ 清除后字段为空
- ✅ 显示"保存成功"提示

---

## 表单字段（从源码提取）

| 字段名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| name | Input | 是 | 部门名称 |
| code | Input | 是 | 唯一编码 |
| sort | InputNumber | 是 | 排序 |
| enabled | RadioGroup | 是 | 是否启用 |
| parentId | ApiTreeSelect | 否 | 所属上级 |
| leaderIdList | ApiSelect | 否 | 部门负责人（多选，使用 /sys/user/select） |
| mainLeaderId | ApiSelect | 否 | 分管领导（单选，使用 /sys/user/select） |
| remark | Textarea | 否 | 备注 |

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
