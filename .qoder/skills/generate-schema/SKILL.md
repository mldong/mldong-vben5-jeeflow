---
name: generate-schema
description: 根据用户需求生成 Schema 数据模型 JSON，可直接导入到表单设计器。当用户需要生成数据模型、创建表单结构、设计字段配置时使用此技能。
---

# Schema 生成技能

根据用户描述的业务需求，生成符合 Vben5 框架规范的 Schema JSON 数据，可直接粘贴到表单设计器中使用。

> **技能定位**：
>
> - **generate-schema**：从零生成 Schema JSON（当前技能）
> - **schemas-optimization**：优化已有的 `schemas/index.ts`（参考 `../schemas-optimization/SKILL.md`）

## 📋 目录

- [字段智能识别规则](#字段智能识别规则-) ⭐ 核心
- [Schema 数据结构](#schema-数据结构)
- [字段 ext 配置说明](#字段-ext-配置说明)
- [显示控制规则](#显示控制规则-) ⭐
- [组件类型对照表](#组件类型对照表)
- [生成示例](#生成示例)
- [参考示例 samples/](#参考示例-samples) ⭐
- [JSON 合法性校验](#json-合法性校验) ⭐
- [使用流程](#使用流程)

---

## 字段智能识别规则 ⭐（核心）

生成 Schema 时，AI 需要根据字段名和标题语义智能判断组件类型：

### 字段类型识别

| 字段名特征 | 标题关键词 | 组件类型 | 说明 |
| --- | --- | --- | --- |
| 包含 `Type`, `Status`, `Gender`, `Category`, `Level` 等 | 包含"类型", "状态", "性别", "分类", "级别"等 | **ApiDict** | 字典字段 |
| **`is` 开头** | **包含"是否"** | **ApiDict** | **通用字典 `yes_no`** |
| 包含 `Time`, `Date`, `At` 等 | 包含"时间", "日期"等 | **DatePicker** | 日期字段 |
| 包含 `Time` + 范围 | 包含"时间范围", "时间段"等 | **RangePicker** | 日期范围字段 |
| 包含 `Count`, `Amount`, `Price`, `Number` 等 | 包含"数量", "金额", "价格"等 | **InputNumber** | 数字字段 |
| 包含 `Content`, `Desc`, `Remark`, `Note` 等 | 包含"内容", "描述", "备注"等 | **Textarea** | 多行文本 |
| 包含 `Id`, `Dept`, `Post`, `User` 等 | 关联实体 | **ApiSelect** | 下拉选择 |
| 包含 `IdList`, `Ids` 等 | 多选关联 | **ApiSelect + mode** | 多选 |
| 其他文本字段 | - | **Input** | 单行文本（默认） |

### 字典编码识别

```json
// roleType → 角色类型 → ApiDict → sys_role_role_type
// status → 状态 → ApiDict → 表名_status
// enabled → 是否启用 → ApiDict → yes_no
// isEnabled → 是否启用 → ApiDict → yes_no
```

### 关联字段 API 路径

| 关联类型 | API 路径           | 说明     |
| -------- | ------------------ | -------- |
| 部门     | `/sys/dept/tree`   | 树形接口 |
| 用户     | `/sys/user/select` | 用户下拉 |
| 岗位     | `/sys/post/select` | 岗位下拉 |
| 角色     | `/sys/role/select` | 角色下拉 |
| 菜单     | `/sys/menu/tree`   | 树形接口 |

## Schema 数据结构

### 主结构

```typescript
{
  // 基本信息（用于设计器显示）
  name: '模型名称',
  tableName: '表名',
  remark: '描述',

  // 表单级别配置（放在 ext 中）
  ext: {
    layout: 'horizontal',      // 表单布局：horizontal / vertical
    labelWidth: 120,          // 标签宽度（可选）
  },

  // 字段列表（核心数据）
  columns: [
    {
      fieldName: '字段名(英文)',
      remark: '字段标签(中文)',
      component: '组件类型',
      ext: {
        // 通用配置
        span: 12,             // 栅格宽度（6=半宽, 12=整宽）
        required: 1,           // 是否必填（1=是, 0=否）
        addHide: 0,            // 新增时隐藏（1=是, 0=否）
        editHide: 0,           // 编辑时隐藏
        viewHide: 0,           // 详情时隐藏
        listHide: 0,           // 列表时隐藏
        search: 0,             // 是否参与搜索（1=是, 0=否）
        help: '',              // 帮助信息

        // 组件专属配置（格式：组件名_配置名）
        ApiDict_code: '字典编码',
        ApiSelect_api: '/api/endpoint',
        // ... 其他组件配置
      }
    }
  ]
}
```

### 最小可用结构

```json
{
  "name": "用户信息",
  "tableName": "sys_user",
  "remark": "系统用户表",
  "ext": {},
  "columns": [
    {
      "fieldName": "user_name",
      "remark": "用户名",
      "component": "Input",
      "ext": {
        "span": 12,
        "required": 1
      }
    }
  ]
}
```

---

## 字段 ext 配置说明

### 通用配置

| 配置项 | 类型 | 说明 | 示例 |
| --- | --- | --- | --- |
| span | number | 栅格宽度（24栅格，12=两列，24=整宽） | 6, 12 |
| required | number | 是否必填（1=是, 0=否） | 1 |
| addHide | number | 新增时隐藏 | 0, 1 |
| editHide | number | 编辑时隐藏 | 0, 1 |
| viewHide | number | 详情时隐藏 | 0, 1 |
| listHide | number | 列表时隐藏 | 0, 1 |
| search | number | 是否参与搜索（需配合 searchType） | 0, 1 |
| searchType | string | 搜索类型 | 'EQ', 'LIKE', 'IN' |
| searchLabelWidth | number | 搜索表单标签宽度 | 80 |
| help | string | 帮助信息 | '请输入真实姓名' |

### 显示控制规则 ⭐

#### 1. 新增/编辑显示规则

| 配置项     | 值  | 说明               |
| ---------- | --- | ------------------ |
| `addHide`  | 0   | 新增时显示（默认） |
| `addHide`  | 1   | 新增时隐藏         |
| `editHide` | 0   | 编辑时显示（默认） |
| `editHide` | 1   | 编辑时隐藏         |

**典型场景 - 密码字段**：

```json
{
  "fieldName": "password",
  "remark": "密码",
  "component": "InputPassword",
  "ext": {
    "addHide": 0,
    "editHide": 1,
    "help": "新增必填，编辑不显示"
  }
}
```

#### 2. 详情/列表显示规则

| 配置项     | 值  | 说明               |
| ---------- | --- | ------------------ |
| `viewHide` | 0   | 详情时显示（默认） |
| `viewHide` | 1   | 详情时隐藏         |
| `listHide` | 0   | 列表时显示（默认） |
| `listHide` | 1   | 列表时隐藏         |
| `search`   | 0   | 不参与搜索（默认） |
| `search`   | 1   | 参与搜索           |

#### 3. 隐藏域（ID等）

ID 字段需要特殊处理：

```json
{
  "fieldName": "id",
  "remark": "ID",
  "component": "Input",
  "ext": {
    "addHide": 1,
    "editHide": 0,
    "viewHide": 1,
    "help": "系统自动管理，编辑时可见"
  }
}
```

#### 4. defaultValue 默认值配置 ⭐ 重要

以下字段建议设置 `defaultValue`，确保新增时有合理的默认值：

| 字段场景                   | defaultValue | 说明           |
| -------------------------- | ------------ | -------------- |
| `enabled`（是否启用）      | `1`          | 默认启用       |
| `type`（类型，如菜单类型） | `1`          | 默认第一种类型 |
| `sex`（性别）              | `3`          | 默认未知       |
| `isShow`（是否显示）       | `1`          | 默认显示       |
| `isCache`（是否缓存）      | `0`          | 默认不缓存     |
| `isSync`（是否同步）       | `0`          | 默认不同步     |
| `isLocked`（是否锁定）     | `0`          | 默认不锁定     |

**示例**：

```json
{
  "fieldName": "enabled",
  "defaultValue": 1,
  "component": "ApiDict",
  "ext": {
    "ApiDict_code": "yes_no",
    "ApiDict_renderType": "RadioGroup",
    "ApiDict_isBtn": true
  }
}
```

#### 5. 分割线（分组）

使用 `Divider` 组件进行字段分组：

```json
{
  "fieldName": "baseinfo",
  "remark": "基础信息",
  "component": "Divider"
}
```

#### 6. 搜索字段配置 ⭐

搜索字段必须同时配置 `search: 1` 和 `searchType`：

| searchType | 说明     | 适用组件                  | 字段名示例        |
| ---------- | -------- | ------------------------- | ----------------- |
| `EQ`       | 精确匹配 | Input、ApiDict、ApiSelect | `m_EQ_userName`   |
| `LIKE`     | 模糊匹配 | Input                     | `m_LIKE_userName` |
| `IN`       | 多选匹配 | ApiSelect（多选）         | `m_IN_status`     |

**示例**：

```json
{
  "fieldName": "user_name",
  "remark": "用户名",
  "component": "Input",
  "ext": {
    "search": 1,
    "searchType": "LIKE"
  }
}

{
  "fieldName": "status",
  "remark": "状态",
  "component": "ApiSelect",
  "ext": {
    "search": 1,
    "searchType": "IN",
    "ApiSelect_api": "/api/status/select"
  }
}
```

---

## 组件配置参考

> 完整的组件 ext 配置清单请参考 [.qoder/rules/schema-data-model.md](../rules/schema-data-model.md) 第三章 SchemaField 的"组件专属 ext 配置"部分。

### 常用组件速查

| 组件 | ext 前缀 | 关键配置 |
| --- | --- | --- |
| **ApiDict** | `ApiDict_` | `code`, `renderType`, `isBtn` |
| **ApiSelect** | `ApiSelect_` | `api`, `params`, `mode`, `cache` |
| **ApiTreeSelect** | `ApiTreeSelect_` | `api`, `viewLabelKey` |
| **ApiRadioGroup** | `ApiRadioGroup_` | `api`, `immediate` |
| **ApiCheckboxGroup** | `ApiCheckboxGroup_` | `api`, `immediate` |
| **ApiCascader** | `ApiCascader_` | `api`, `isLoadData`, `showSearch` |
| **ApiSelectTable** | `ApiSelectTable_` | `api`, `columns`, `modalType` |
| **DatePicker** | `DatePicker_` | `mode`, `format`, `valueFormat` |
| **Input** | `Input_` | `type`, `maxlength` |
| **InputPassword** | `InputPassword_` | `visibilityToggle` |
| **Switch** | `Switch_` | `dataType`, `checkedValue` |

### 常用字典编码

```json
"yes_no"               // 是否
"sex"                  // 性别
"sys_menu_type"         // 菜单类型
"sys_role_role_type"   // 角色类型
```

### 常用 API 路径

| 关联类型 | API 路径           | 说明     |
| -------- | ------------------ | -------- |
| 部门     | `/sys/dept/tree`   | 树形接口 |
| 菜单     | `/sys/menu/tree`   | 树形接口 |
| 用户     | `/sys/user/select` | 用户下拉 |
| 岗位     | `/sys/post/select` | 岗位下拉 |
| 角色     | `/sys/role/select` | 角色下拉 |

---

## 组件类型对照表

---

## 组件类型对照表

### 基础输入组件

| 组件          | 说明     | 适用场景         |
| ------------- | -------- | ---------------- |
| Input         | 单行文本 | 姓名、账号、地址 |
| InputNumber   | 数字输入 | 年龄、数量、金额 |
| Textarea      | 多行文本 | 备注、描述       |
| InputPassword | 密码输入 | 密码字段         |

### 选择组件

| 组件                  | 说明         | 适用场景     |
| --------------------- | ------------ | ------------ |
| Select                | 静态下拉     | 少量固定选项 |
| RadioGroup            | 单选按钮组   | 少量选项     |
| CheckboxGroup         | 多选按钮组   | 标签选择     |
| Switch                | 开关         | 是否启用     |
| ApiSelect             | 远程下拉     | 动态数据     |
| ApiTreeSelect         | 远程树选择   | 部门、分类   |
| ApiDict               | 字典选择     | 枚举类型     |
| ApiRadioGroup         | 远程单选组   | 远程选项     |
| ApiCheckboxGroup      | 远程多选组   | 远程多选     |
| ApiRadioClassGroup    | 远程分组单选 | 按分类选项   |
| ApiCheckboxClassGroup | 远程分组多选 | 按分类多选   |

### 日期时间组件

| 组件        | 说明     | 适用场景   |
| ----------- | -------- | ---------- |
| DatePicker  | 日期选择 | 生日、日期 |
| RangePicker | 日期范围 | 时间区间   |

> 💡 **提示**：如需时间选择，将 `DatePicker_mode` 设置为 `'time'` 即可。

### 其他组件

| 组件           | 说明         | 适用场景             |
| -------------- | ------------ | -------------------- |
| Upload         | 文件上传     | 头像、附件           |
| Divider        | 分割线       | 分组分隔             |
| IconPicker     | 图标选择     | 图标配置             |
| ApiCascader    | 远程级联选择 | 省市联动             |
| ApiSelectTable | 表格选择器   | 选择后查看详情       |
| EditTable      | 编辑表格     | 键值对编辑           |
| AiEditor       | AI编辑器     | 富文本编辑           |
| UserSelect     | 用户选择器   | 部门负责人、分管领导 |

---

## 生成示例

### 示例1：用户注册表单

**用户需求**：创建一个用户注册表单，包含用户名、密码、确认密码、性别、生日、手机号、简介

```json
{
  "name": "用户注册",
  "tableName": "sys_user_register",
  "remark": "用户注册表单",
  "ext": {
    "layout": "horizontal",
    "labelWidth": 100
  },
  "columns": [
    {
      "fieldName": "user_name",
      "remark": "用户名",
      "component": "Input",
      "ext": {
        "span": 12,
        "required": 1,
        "help": "4-20位字母、数字或下划线"
      }
    },
    {
      "fieldName": "password",
      "remark": "密码",
      "component": "InputPassword",
      "ext": {
        "span": 12,
        "required": 1
      }
    },
    {
      "fieldName": "confirm_password",
      "remark": "确认密码",
      "component": "InputPassword",
      "ext": {
        "span": 12,
        "required": 1
      }
    },
    {
      "fieldName": "gender",
      "remark": "性别",
      "component": "ApiDict",
      "ext": {
        "span": 12,
        "required": 1,
        "ApiDict_code": "sex"
      }
    },
    {
      "fieldName": "birthday",
      "remark": "生日",
      "component": "DatePicker",
      "ext": {
        "span": 12,
        "DatePicker_format": "YYYY-MM-DD"
      }
    },
    {
      "fieldName": "phone",
      "remark": "手机号",
      "component": "Input",
      "ext": {
        "span": 12,
        "required": 1
      }
    },
    {
      "fieldName": "description",
      "remark": "简介",
      "component": "Textarea",
      "ext": {
        "span": 24,
        "help": "简单介绍一下自己"
      }
    }
  ]
}
```

### 示例2：订单管理表单

**用户需求**：订单管理，包含订单号、客户名称、订单金额、订单状态、支付方式、下单时间、备注

```json
{
  "name": "订单管理",
  "tableName": "biz_order",
  "remark": "订单信息管理",
  "ext": {
    "layout": "horizontal"
  },
  "columns": [
    {
      "fieldName": "order_no",
      "remark": "订单号",
      "component": "Input",
      "ext": {
        "span": 12,
        "required": 1,
        "addHide": 1
      }
    },
    {
      "fieldName": "customer_name",
      "remark": "客户名称",
      "component": "Input",
      "ext": {
        "span": 12,
        "required": 1
      }
    },
    {
      "fieldName": "amount",
      "remark": "订单金额",
      "component": "InputNumber",
      "ext": {
        "span": 12,
        "required": 1,
        "InputNumber_min": 0,
        "InputNumber_precision": 2
      }
    },
    {
      "fieldName": "status",
      "remark": "订单状态",
      "component": "ApiDict",
      "ext": {
        "span": 12,
        "required": 1,
        "ApiDict_code": "order_status"
      }
    },
    {
      "fieldName": "pay_type",
      "remark": "支付方式",
      "component": "Select",
      "ext": {
        "span": 12,
        "required": 1,
        "Select_options": [
          { "label": "微信支付", "value": "wechat" },
          { "label": "支付宝", "value": "alipay" },
          { "label": "银行卡", "value": "bank" }
        ]
      }
    },
    {
      "fieldName": "order_time",
      "remark": "下单时间",
      "component": "DatePicker",
      "ext": {
        "span": 12,
        "required": 1,
        "addHide": 1
      }
    },
    {
      "fieldName": "remark",
      "remark": "备注",
      "component": "Textarea",
      "ext": {
        "span": 24
      }
    }
  ]
}
```

### 示例3：审批流程表单

**用户需求**：请假申请，包含申请人、部门、请假类型、开始日期、结束日期、请假时长、请假原因

```json
{
  "name": "请假申请",
  "tableName": "wf_leave",
  "remark": "员工请假申请表单",
  "ext": {
    "layout": "horizontal",
    "labelWidth": 100
  },
  "columns": [
    {
      "fieldName": "applicant",
      "remark": "申请人",
      "component": "ApiSelect",
      "ext": {
        "span": 12,
        "required": 1,
        "ApiSelect_api": "/sys/user/select",
        "addHide": 1
      }
    },
    {
      "fieldName": "dept_id",
      "remark": "部门",
      "component": "ApiTreeSelect",
      "ext": {
        "span": 12,
        "required": 1,
        "ApiTreeSelect_api": "/sys/dept/tree",
        "addHide": 1
      }
    },
    {
      "fieldName": "leave_type",
      "remark": "请假类型",
      "component": "ApiDict",
      "ext": {
        "span": 12,
        "required": 1,
        "ApiDict_code": "leave_type"
      }
    },
    {
      "fieldName": "start_date",
      "remark": "开始日期",
      "component": "DatePicker",
      "ext": {
        "span": 12,
        "required": 1,
        "DatePicker_format": "YYYY-MM-DD"
      }
    },
    {
      "fieldName": "end_date",
      "remark": "结束日期",
      "component": "DatePicker",
      "ext": {
        "span": 12,
        "required": 1,
        "DatePicker_format": "YYYY-MM-DD"
      }
    },
    {
      "fieldName": "duration",
      "remark": "请假时长",
      "component": "InputNumber",
      "ext": {
        "span": 12,
        "required": 1,
        "help": "单位：天"
      }
    },
    {
      "fieldName": "reason",
      "remark": "请假原因",
      "component": "Textarea",
      "ext": {
        "span": 24,
        "required": 1,
        "help": "请详细说明请假事由"
      }
    }
  ]
}
```

---

## 使用流程

### 1. 描述需求

用户描述表单需求，例如：

> "帮我生成一个员工信息表单，包含姓名、工号、部门、岗位、入职日期、薪资、备注"

### 2. AI 生成 Schema

根据需求生成符合规范的 JSON

### 3. 导入设计器

将生成的 JSON 粘贴到表单设计器的"导入 JSON"功能中

### 4. 微调完善

在设计器中调整字段顺序、默认值、验证规则等

### 5. 保存使用

点击保存，Schema 数据将保存到后端数据库

---

## 参考示例 samples/

### samples 定位

samples 是参考示例文件，位于 `generate-schema/samples/` 目录下，用于帮助 AI 理解如何生成符合 schema.ts 转换规则的 JSON。

**AI 生成时应该**：

1. 参考 samples 中的字段配置和 ext 格式
2. 根据字段语义选择合适的组件类型
3. 根据组件类型从 `schema-field/data/` 中选择合适的 ext 配置

### 能力边界

- ✅ 表单布局（span、layout）
- ✅ 字段配置（required、help、hide）
- ✅ 组件属性（ApiDict_code、ApiSelect_api 等）
- ✅ 默认值（defaultValue）

- ❌ 复杂依赖逻辑（dependencies.disabled/if/rules 函数）
- ❌ 确认密码一致性验证
- ❌ 权限控制逻辑
- ❌ 动态组件属性（componentProps 函数）

> 💡 **提示**：复杂交互场景需要在表单设计器中手动补充。

### 文件说明

| 文件 | 场景 | 特点 |
| --- | --- | --- |
| `01-user-form.json` | 用户管理 | Input/ApiDict/ApiTreeSelect/ApiSelect/Avatar |
| `02-role-form.json` | 角色管理 | Input/ApiDict/InputNumber |
| `03-dept-form.json` | 部门管理 | ApiTreeSelect/ApiSelect多选 |
| `04-post-form.json` | 岗位管理 | 简洁表单示例 |
| `05-menu-form.json` | 菜单管理 | 包含 labelWidth、自定义 help |

### 常用配置模板

**API 组件使用规范**：

- **字典字段** → `ApiDict` + `ApiDict_code: "字典编码"` + `ApiDict_renderType: "RadioGroup"` + `ApiDict_isBtn: true`
- **树形数据** → `ApiTreeSelect` + `ApiTreeSelect_api: "/接口地址"`
- **列表数据** → `ApiSelect` + `ApiSelect_api: "/接口地址"`
- **多选数据** → `ApiSelect` + `ApiSelect_mode: "multiple"`
- **分组多选** → `ApiCheckboxClassGroup` + `ApiCheckboxClassGroup_api`

**常用字典 Code**：

| 字典编码             | 说明     |
| -------------------- | -------- |
| `yes_no`             | 是否     |
| `sex`                | 性别     |
| `sys_menu_type`      | 菜单类型 |
| `sys_role_role_type` | 角色类型 |

---

## JSON 合法性校验

生成 Schema JSON 后，必须进行合法性校验，确保符合以下规范：

### 必需字段校验

| 字段        | 类型   | 必填 | 说明                     |
| ----------- | ------ | ---- | ------------------------ |
| `name`      | string | ✅   | 模型名称                 |
| `tableName` | string | ✅   | 表名（英文字母、下划线） |
| `remark`    | string | -    | 描述                     |
| `columns`   | array  | ✅   | 字段数组（不能为空）     |

### 字段必填属性

每个 column 必须包含以下属性：

| 属性        | 类型   | 必填 | 说明                 |
| ----------- | ------ | ---- | -------------------- |
| `fieldName` | string | ✅   | 字段名（下划线命名） |
| `remark`    | string | ✅   | 字段标签（中文）     |
| `component` | string | ✅   | 组件类型             |
| `ext`       | object | ✅   | 扩展配置（不能省略） |

### 常见错误及修正

```json
// ❌ 错误 1：缺少 ext 字段
{
  "fieldName": "user_name",
  "remark": "用户名",
  "component": "Input"
}

// ✅ 正确：ext 为空对象也要写
{
  "fieldName": "user_name",
  "remark": "用户名",
  "component": "Input",
  "ext": {}
}

// ❌ 错误 2：columns 为空数组
{ "columns": [] }

// ✅ 正确：columns 至少包含一个字段
{ "columns": [{ "fieldName": "xxx", ... }] }

// ❌ 错误 3：fieldName 使用驼峰命名
{ "fieldName": "userName" }

// ✅ 正确：fieldName 使用下划线命名
{ "fieldName": "user_name" }

// ❌ 错误 4：ext 属性名错误（如 ApiDict_code 写成 ApiDictCode）
{ "ext": { "ApiDictCode": "yes_no" } }

// ✅ 正确：使用下划线格式
{ "ext": { "ApiDict_code": "yes_no" } }
```

### 生成后自检清单

- [ ] JSON 语法正确（无多余逗号、引号匹配）
- [ ] `columns` 是非空数组
- [ ] 每个 column 有 `fieldName`、`remark`、`component`、`ext`
- [ ] `fieldName` 使用下划线命名
- [ ] `ext` 中的组件专属配置使用 `组件名_属性名` 格式

---

## 注意事项

1. **fieldName** 使用英文下划线命名，如 `user_name`、`order_no`，与数据库表字段名保持一致
2. **remark** 使用中文描述，如 `用户名`、`订单号`
3. **span 控制布局**：框架栅格为 24，span 值会自动除以 2 转换为 Tailwind 栅格
   - `span: 12` → `md:col-span-6`（两列布局）
   - `span: 24` → `md:col-span-12`（单列布局）
4. **required** 值为数字：1=必填、0=非必填
5. **组件专属配置** 使用 `组件名_配置名` 格式，如 `ApiDict_code`、`ApiSelect_api`
6. **RadioGroup 按钮样式** 需要同时配置 `ApiDict_renderType: "RadioGroup"` 和 `ApiDict_isBtn: true`
7. **默认值** 对于 `enabled`、`type`、`sex` 等字段建议设置 `defaultValue`
8. **fieldName 重复** 在同一个 schema 中不能有相同的 fieldName
9. **ext 字段** 不能省略，即使为空也要写 `ext: {}`

## schema.ts 转换说明

生成的 JSON 会通过 `src/store/schema.ts` 中的转换函数处理：

| JSON 配置                | 转换结果                              |
| ------------------------ | ------------------------------------- |
| `fieldName: "user_name"` | `fieldName: "userName"`（自动转驼峰） |
| `span: 12`               | `formItemClass: "md:col-span-6"`      |
| `required: 1`            | `rules: "required"`                   |
| `viewHide: 1`            | `ifDetail: false`                     |
| `ApiDict_code: "yes_no"` | `componentProps.code: "yes_no"`       |

> 💡 **提示**：生成的 Schema 可直接粘贴到表单设计器的"导入 JSON"功能中使用。
