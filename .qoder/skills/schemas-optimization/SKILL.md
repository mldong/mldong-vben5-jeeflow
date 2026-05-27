---
name: schemas-optimization
description: 智能优化CRUD代码生成器生成的Schemas配置，包括字段类型识别、组件规范统一、搜索表单优化等。当需要优化schemas/index.ts、调整表格列配置、统一表单字段组件时使用此技能。
---

# CRUD Schemas 优化技能

## 概述

本技能用于优化代码生成工具生成的 `schemas/index.ts` 文件，基于 Vben5 框架的表单和表格规范进行精准优化。

## 适用场景

- 代码生成后需要优化 `schemas/index.ts`
- 需要根据 Vben5 规范调整表单和表格配置
- 需要统一项目的组件使用规范

## 优化原则

1. **参考 Vben5 规范**：基于 `vben5-form` 和 `vben5-grid` 技能文档
2. **智能字段识别**：根据字段名和标题语义判断组件类型
3. **统一组件规范**：字典字段统一使用 ApiDict
4. **符合项目惯例**：参考项目中已有的优质样例（如 sys/config，sys/dept，sys/dict，sys/dict-item，sys/menu，sys/post，sys/role，sys/user,dev/schema，dev/schema-field，dev/schema-group）
5. **默认生成 Input**：代码生成器默认所有字段为 Input，需要 AI 智能优化

## 组件配置参考

> 完整的组件 ext 配置和转换规则请参考 [.qoder/rules/schema-data-model.md](../rules/schema-data-model.md)。

### 常用组件速查

| 组件                 | ext 前缀                          | 关键配置 |
| -------------------- | --------------------------------- | -------- |
| **ApiDict**          | `code`, `renderType`, `isBtn`     |
| **ApiSelect**        | `api`, `params`, `mode`, `cache`  |
| **ApiTreeSelect**    | `api`, `viewLabelKey`             |
| **ApiRadioGroup**    | `api`, `immediate`                |
| **ApiCheckboxGroup** | `api`, `immediate`                |
| **ApiCascader**      | `api`, `isLoadData`, `showSearch` |
| **ApiSelectTable**   | `api`, `columns`, `modalType`     |
| **DatePicker**       | `mode`, `format`, `valueFormat`   |

### 组件类型对照表

#### 基础输入组件

| 组件          | 说明     | 适用场景         |
| ------------- | -------- | ---------------- |
| Input         | 单行文本 | 姓名、账号、地址 |
| InputNumber   | 数字输入 | 年龄、数量、金额 |
| Textarea      | 多行文本 | 备注、描述       |
| InputPassword | 密码输入 | 密码字段         |

#### 选择组件

| 组件             | 说明         | 适用场景         |
| ---------------- | ------------ | ---------------- |
| Select           | 静态下拉     | 少量固定选项     |
| RadioGroup       | 单选按钮组   | 少量选项         |
| CheckboxGroup    | 多选按钮组   | 标签选择         |
| Switch           | 开关         | 是否启用         |
| ApiSelect        | 远程下拉     | 动态数据（通用） |
| ApiTreeSelect    | 远程树选择   | 部门、分类       |
| ApiDict          | 字典选择     | 枚举类型         |
| ApiRadioGroup    | 远程单选组   | 远程选项（单选） |
| ApiCheckboxGroup | 远程多选组   | 远程选项（多选） |
| ApiCascader      | 远程级联选择 | 省市联动         |
| ApiSelectTable   | 表格选择器   | 选择后查看详情   |

#### 日期时间组件

| 组件        | 说明     | 适用场景   |
| ----------- | -------- | ---------- |
| DatePicker  | 日期选择 | 生日、日期 |
| RangePicker | 日期范围 | 时间区间   |

#### 其他组件

| 组件       | 说明     | 适用场景             |
| ---------- | -------- | -------------------- |
| Upload     | 文件上传 | 头像、附件           |
| Divider    | 分割线   | 分组分隔             |
| IconPicker | 图标选择 | 图标配置             |
| AiEditor   | AI编辑器 | 富文本编辑           |
| EditTable  | 编辑表格 | 键值对编辑           |
| TableLink  | 路由跳转 | 表格列跳转           |
| UserSelect | 用户选择 | 部门负责人、分管领导 |

## 优化步骤

### 第零步：智能字段识别（核心）

**代码生成器默认所有字段都是 Input，AI 需要根据字段名和标题语义智能判断组件类型：**

#### 字段类型识别规则

| 字段名特征 | 标题关键词 | 组件类型 | 说明 |
| --- | --- | --- | --- |
| 包含 `Type`, `Status`, `Gender`, `Category`, `Level` 等 | 包含"类型", "状态", "性别", "分类", "级别"等 | **ApiDict** | 字典字段 |
| **`is` 开头** | **包含"是否"** | **ApiDict** | **通用字典 `yes_no`** |
| 包含 `Time`, `Date`, `At` 等 | 包含"时间", "日期"等 | **DatePicker** | 日期字段 |
| 包含 `Time` + 范围 | 包含"时间范围", "时间段"等 | **RangePicker** | 日期范围字段 |
| 包含 `Count`, `Amount`, `Price`, `Number` 等 | 包含"数量", "金额", "价格"等 | **InputNumber** | 数字字段 |
| 包含 `Content`, `Desc`, `Remark`, `Note` 等 | 包含"内容", "描述", "备注"等 | **Textarea** | 多行文本 |
| 其他文本字段 | - | **Input** | 单行文本（默认） |

#### 字典字段判断示例

```typescript
// ❌ 生成后（默认都是Input）
{
  field: 'roleType',
  title: '角色类型',
  // 代码生成器不知道这是字典字段
}

// ✅ AI 识别后（根据字段名 roleType 和标题“角色类型”判断为字典）
{
  field: 'roleType',
  title: '角色类型',
  cellRender: {
    name: 'ApiDict',
    props: {
      code: 'sys_role_role_type',  // 表名_字段名
    },
  },
}
```

**字典字段命名规律**：

- `roleType` → 角色类型 → ApiDict → `sys_role_role_type`
- `status` → 状态 → ApiDict → `表名_status`
- `gender` → 性别 → ApiDict → `表名_gender`
- `enabled` → 是否启用 → ApiDict → `yes_no`
- **`isEnabled` → 是否启用 → ApiDict → `yes_no`**
- **`isDeleted` → 是否删除 → ApiDict → `yes_no`**
- **`isActive` → 是否激活 → ApiDict → `yes_no`**

---

### 第一步：优化表格列配置（gridSchemas.columns）

#### 1.1 移除不必要的字段

```typescript
// ❌ 移除 id 字段（列表不显示主键）
{
  field: 'id',
  title: '主键',
  minWidth: 80,
}

// ❌ 移除系统字段（createUser, updateUser）
{
  field: 'createUser',
  title: '创建用户',
  minWidth: 100,
}
```

#### 1.2 枚举字段使用 cellRender + ApiDict

**AI 识别逻辑**：

1. 看到字段名包含 `Type`, `Status`, `Gender` 等 → 判断为字典字段
2. **看到字段名以 `is` 开头 + 标题包含“是否” → 判断为通用字典 `yes_no`**
3. 看到标题包含“类型”, “状态”, “性别”等 → 确认是字典字段
4. 生成 `ApiDict` 配置，`code` 为 `表名_字段名` 或 `yes_no`

```typescript
// ❌ 生成后（默认是Input）
{
  field: 'roleType',
  title: '角色类型',
  minWidth: 80,
}

// ✅ AI 识别后（根据字段名和标题判断为字典）
{
  field: 'roleType',
  title: '角色类型',
  minWidth: 80,
  cellRender: {
    name: 'ApiDict',
    props: {
      code: 'sys_role_role_type',  // 表名_字段名
    },
  },
}
```

**更多字典字段示例**：

```typescript
// status → 状态
{ field: 'status', title: '状态', cellRender: { name: 'ApiDict', props: { code: '表名_status' } } }

// gender → 性别
{ field: 'gender', title: '性别', cellRender: { name: 'ApiDict', props: { code: '表名_gender' } } }

// enabled → 是否启用
{ field: 'enabled', title: '是否启用', cellRender: { name: 'ApiDict', props: { code: 'yes_no' } } }

// category → 分类
{ field: 'category', title: '分类', cellRender: { name: 'ApiDict', props: { code: '表名_category' } } }

// is 开头的字段 → 通用字典 yes_no
{ field: 'isEnabled', title: '是否启用', cellRender: { name: 'ApiDict', props: { code: 'yes_no' } } }
{ field: 'isDeleted', title: '是否删除', cellRender: { name: 'ApiDict', props: { code: 'yes_no' } } }
{ field: 'isActive', title: '是否激活', cellRender: { name: 'ApiDict', props: { code: 'yes_no' } } }
{ field: 'isDefault', title: '是否默认', cellRender: { name: 'ApiDict', props: { code: 'yes_no' } } }
```

**说明**：

- 表格列中的枚举字段保留 `cellRender`
- 使用 `ApiDict` 组件，通过后端字典管理
- 字典编码规范：`表名_字段名`（如：`sys_role_role_type`）

#### 1.3 日期字段使用 cellRender + DatePicker

**重要说明**：

- ✅ **不使用 formatter**
- ✅ 每个表单组件都有对应的回显组件
- ✅ DatePicker 的回显组件也是 DatePicker
- ✅ 使用 `cellRender` 配置回显组件

```typescript
// ❌ 生成后（默认是Input）
{
  field: 'createTime',
  title: '创建时间',
  minWidth: 160,
}

// ✅ AI 识别后（根据字段名 createTime 判断为日期）
{
  field: 'createTime',
  title: '创建时间',
  minWidth: 160,
  cellRender: {
    name: 'DatePicker',
    props: {
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  },
}
```

**更多日期字段示例**：

```typescript
// birthday → 出生日期
{
  field: 'birthday',
  title: '出生日期',
  cellRender: {
    name: 'DatePicker',
    props: { format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD' }
  }
}

// startTime → 开始时间
{
  field: 'startTime',
  title: '开始时间',
  cellRender: {
    name: 'DatePicker',
    props: { format: 'YYYY-MM-DD HH:mm:ss', valueFormat: 'YYYY-MM-DD HH:mm:ss' }
  }
}

// expiredAt → 过期时间
{
  field: 'expiredAt',
  title: '过期时间',
  cellRender: {
    name: 'DatePicker',
    props: { format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD' }
  }
}
```

#### 1.4 操作列配置

```typescript
{
  width: 160,  // 或 200、250
  title: '操作',
  align: 'center',
  slots: { default: 'ACTION' },
  fixed: 'right',
}
```

### 第二步：优化搜索表单（searchFormSchemas.schema）

#### 2.1 搜索表单规范

**⚠️ 重要约束**（来自 vben5-form 技能）：

- ❌ **不要配置 `formItemClass`** - 搜索表单父容器有自己的布局
- ❌ **不要配置 `rules`** - 搜索表单不需要验证
- ❌ **不要配置 `defaultValue`** - 搜索表单通常不需要默认值

#### 2.2 文本字段搜索

```typescript
{
  component: 'Input',
  fieldName: 'm_LIKE_name',  // 模糊搜索
  label: '角色名称',
  componentProps: {
    placeholder: '请输入角色名称',
    allowClear: true,
  },
}
```

**搜索字段命名规范**：

- `m_LIKE_字段名`：模糊搜索（文本字段）
- `m_EQ_字段名`：精确匹配（**仅 `yes_no` 字典**）
- `m_IN_字段名`：包含匹配（**其他所有字典字段，多选**）
- `m_BETWEEN_字段名`：范围搜索（日期、数字）

#### 2.3 枚举字段搜索（使用 ApiDict）

**AI 识别逻辑**：

1. 识别搜索字段中的枚举字段（字段名包含 Type, Status, Gender 等）
2. 将默认的 Input 改为 ApiDict
3. **根据字典类型决定搜索方式**：
   - `yes_no` → `m_EQ_`（单选）
   - **其他字典** → `m_IN_`（多选）
4. **renderType 统一使用 `Select`**
5. **多选字段添加 `mode: 'multiple'`**

```typescript
// ❌ 生成后（默认是Input）
{
  component: 'Input',
  fieldName: 'm_EQ_status',
  label: '状态',
  componentProps: {
    placeholder: '请输入状态',
    allowClear: true,
  },
}

// ✅ AI 识别后（非 yes_no 字典，使用 m_IN_ 多选）
{
  component: 'ApiDict',
  fieldName: 'm_IN_status',  // 使用 m_IN_ 多选
  label: '状态',
  componentProps: {
    placeholder: '请选择',
    allowClear: true,
    code: '表名_status',
    renderType: 'Select',  // 统一使用 Select
    mode: 'multiple',  // 多选模式
  },
}
```

**yes_no 特殊处理**：

```typescript
// yes_no 使用 m_EQ_ 单选
{
  component: 'ApiDict',
  fieldName: 'm_EQ_enabled',  // 使用 m_EQ_ 单选
  label: '是否启用',
  componentProps: {
    placeholder: '请选择',
    allowClear: true,
    code: 'yes_no',
    renderType: 'Select',  // 统一使用 Select
    // 不需要 mode: 'multiple'
  },
}
```

#### 2.4 搜索字段数量

- 建议保留 2-4 个常用搜索字段
- 只保留业务中最常用的搜索条件

### 第三步：优化表单字段（formSchamas.schema）

#### 3.1 隐藏系统字段

```typescript
{
  fieldName: 'id',
  label: '角色ID',
  component: 'Input',
  dependencies: {
    show: false,  // 隐藏字段
    triggerFields: ['id'],
  },
}
```

#### 3.2 字典字段使用 ApiDict

**AI 识别逻辑**：

1. 遍历表单字段，根据字段名和标题判断是否为字典字段
2. 将默认的 Input 改为 ApiDict
3. 配置完整的 ApiDict 属性（code, renderType, placeholder）

```typescript
// ❌ 生成后（默认是Input）
{
  fieldName: 'roleType',
  label: '角色类型',
  component: 'Input',
  componentProps: {
    placeholder: '请输入角色类型',
    allowClear: true,
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}

// ✅ AI 识别后（根据字段名 roleType 和标题“角色类型”判断为字典）
{
  fieldName: 'roleType',
  label: '角色类型',
  component: 'ApiDict',  // 改为 ApiDict
  rules: 'selectRequired',
  componentProps: {
    placeholder: '请选择角色类型',
    allowClear: true,
    code: 'sys_role_role_type',  // 表名_字段名
    renderType: 'Select',
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**更多字典字段识别示例**：

```typescript
// gender → 性别 → ApiDict
{
  fieldName: 'gender',
  label: '性别',
  component: 'ApiDict',
  componentProps: {
    code: '表名_gender',
    renderType: 'RadioGroup',  // 选项少用 RadioGroup
  },
}

// status → 状态 → ApiDict
{
  fieldName: 'status',
  label: '状态',
  component: 'ApiDict',
  componentProps: {
    code: '表名_status',
    renderType: 'Select',  // 选项多用 Select
  },
}

// category → 分类 → ApiDict
{
  fieldName: 'category',
  label: '分类',
  component: 'ApiDict',
  componentProps: {
    code: '表名_category',
    renderType: 'Select',
  },
}

// is 开头的字段 → 通用字典 yes_no
{
  fieldName: 'isEnabled',
  label: '是否启用',
  component: 'ApiDict',
  defaultValue: 1,
  componentProps: {
    code: 'yes_no',
    renderType: 'RadioGroup',
    isBtn: true,  // 开关字段使用按钮样式
  },
}

{
  fieldName: 'isDeleted',
  label: '是否删除',
  component: 'ApiDict',
  defaultValue: 0,
  componentProps: {
    code: 'yes_no',
    renderType: 'RadioGroup',
    isBtn: true,
  },
}
```

**ApiDict 完整配置**：

```typescript
{
  component: 'ApiDict',
  componentProps: {
    code: 'sys_role_role_type',  // 字典编码（必填）
    renderType: 'Select',  // 或 'RadioGroup'
    isBtn: true,  // 可选：按钮样式（用于开关字段）
    placeholder: '请选择',
    allowClear: true,
  }
}
```

#### 3.3 关联字段使用 ApiSelect（通用下拉接口）

**框架提供通用下拉接口规范**：

**接口路径规则**：`/{module}/{entity}/select`，如：

- `/biz/student/select` - 学生下拉列表
- `/biz/clazz/select` - 班级下拉列表
- `/sys/user/select` - 用户下拉列表
- `/sys/post/select` - 岗位下拉列表
- `/dev/schemaGroup/select` - 元数据分组下拉列表

**后端返回格式**：

```typescript
// 通用下拉接口已返回标准格式：[{ label: 'xxx', value: 'xxx' }]
// 无需配置 labelField 和 valueField
[
  { label: '张三', value: '1' },
  { label: '李四', value: '2' },
];
```

**使用方式**：

```typescript
// ✅ 推荐：直接使用字符串路径，无需 labelField/valueField
{
  fieldName: 'classId',
  label: '班级',
  component: 'ApiSelect',
  rules: 'required',
  componentProps: {
    placeholder: '请选择班级',
    api: '/biz/clazz/select',  // 字符串路径
    params: {                   // 通过 params 告诉后端如何取值
      labelKey: 'name',         // 后端用 name 字段作为 label
      valueKey: 'id',           // 后端用 id 字段作为 value
    },
    cache: true,                // 启用缓存（5分钟）
    allowClear: true,
  } as any,
  formItemClass: 'md:col-span-6 sm:col-span-1',
}

// ❌ 不推荐：使用 labelField/valueField（这些是前端处理用的，不适用于通用接口）
{
  fieldName: 'classId',
  component: 'ApiSelect',
  componentProps: {
    api: '/biz/clazz/select',
    labelField: 'name',    // ❌ 错误：通用接口不需要
    valueField: 'id',      // ❌ 错误：通用接口不需要
  }
}
```

**ApiSelect 完整配置**：

```typescript
{
  component: 'ApiSelect',
  componentProps: {
    api: '/biz/clazz/select',    // 通用下拉接口路径（必填）
    params: {                     // 告诉后端如何转换数据
      labelKey: 'name',           // 后端用于 label 的字段
      valueKey: 'id',             // 后端用于 value 的字段
    },
    cache: true,                  // 启用缓存，5分钟过期
    placeholder: '请选择',
    allowClear: true,
    showSearch: true,             // 可选：开启搜索
    searchKeys: 'name,code',      // 可选：搜索字段（后端使用）
    mode: 'multiple',             // 可选：多选模式
  }
}
```

**关联字段识别规则**：

| 字段名特征 | 标题关键词 | 组件类型 | API路径示例 |
| --- | --- | --- | --- |
| 包含 `Id` 结尾 | 包含"用户", "学生", "班级", "部门", "岗位", "角色"等 | **ApiSelect** | `/biz/{entity}/select` |
| 包含 `IdList`, `Ids` 结尾 | 包含"列表", "多个"等 | **ApiSelect + mode: multiple** | `/biz/{entity}/select` |

**关联字段示例**：

```typescript
// classId → 班级 → ApiSelect
{
  fieldName: 'classId',
  label: '班级',
  component: 'ApiSelect',
  componentProps: {
    api: '/biz/clazz/select',
    params: {
      labelKey: 'name',
      valueKey: 'id',
    },
    cache: true,
  },
}

// teacherId → 教师 → ApiSelect（带搜索）
{
  fieldName: 'teacherId',
  label: '授课教师',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    params: {
      labelKey: 'name',
      valueKey: 'id',
    },
    cache: true,
    showSearch: true,
    searchKeys: 'name,phone',  // 支持按姓名、电话搜索
  },
}

// leaderIdList → 负责人列表 → ApiSelect 多选
{
  fieldName: 'leaderIdList',
  label: '部门负责人',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    params: {
      labelKey: 'name',
      valueKey: 'id',
    },
    cache: true,
    showSearch: true,
    searchKeys: 'name',
    mode: 'multiple',
  },
}

// targetTable → 目标表 → ApiSelect（自定义 label）
{
  fieldName: 'ext.targetTable',
  label: '目标表',
  component: 'ApiSelect',
  componentProps: {
    api: '/dev/schema/select',
    params: {
      labelKey: 'remark',    // 使用表注释作为 label
      valueKey: 'id',        // 使用 id 作为 value
    },
    cache: true,
    showSearch: true,
    searchKeys: 'tableName,remark',  // 支持按表名、注释搜索
  },
}
```

**说明**：

- ✅ 使用字符串 API 路径，框架自动处理数据加载
- ✅ 使用 `params.labelKey` 和 `params.valueKey` 告诉后端如何转换数据
- ✅ 后端返回标准格式 `[{ label, value }]`，前端直接使用
- ❌ **不要使用** `labelField` 和 `valueField`（这是前端处理用的，通用接口已返回标准格式）
- ✅ 自动缓存机制（5分钟），避免重复请求
- ✅ 支持搜索功能（`showSearch: true` + `searchKeys`）
- ✅ 支持多选模式（`mode: 'multiple'`）

#### 3.4 其他远程 API 组件

除了 ApiSelect，还有其他远程 API 组件可用：

**ApiRadioGroup（远程单选组）**：

```typescript
{
  fieldName: 'region',
  label: '所属区域',
  component: 'ApiRadioGroup',
  componentProps: {
    api: '/sys/region/select',
    immediate: true,
    numberToString: true,
  },
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**ApiCheckboxGroup（远程多选组）**：

```typescript
{
  fieldName: 'tags',
  label: '标签',
  component: 'ApiCheckboxGroup',
  componentProps: {
    api: '/biz/tag/select',
    immediate: true,
    numberToString: true,
  },
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**ApiCascader（远程级联选择）**：

```typescript
{
  fieldName: 'area',
  label: '所在地区',
  component: 'ApiCascader',
  componentProps: {
    api: '/sys/area/tree',
    isLoadData: true,           // 动态加载
    showSearch: true,           // 支持搜索
    asyncFetchParamKey: 'parentCode',  // 懒加载参数
  },
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**ApiSelectTable（表格选择器）** ⭐：

```typescript
{
  fieldName: 'userId',
  label: '选择用户',
  component: 'ApiSelectTable',
  componentProps: {
    api: '/sys/user/page',       // 分页接口
    modalType: 'modal',          // 或 'drawer'
    width: 800,
    labelField: 'realName',      // 回显字段
    valueField: 'id',            // 值字段
    columns: [                   // 表格列定义
      { label: '姓名', value: 'realName' },
      { label: '手机号', value: 'mobilePhone' },
    ],
    searchKeys: [               // 搜索字段
      { label: '姓名', value: 'realName' },
      { label: '手机号', value: 'mobilePhone' },
    ],
    multiple: false,            // 单选
  },
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**UserSelect（用户选择器）** - 支持左树右表选择用户：

```typescript
{
  fieldName: 'leaderIdList',
  label: '部门负责人',
  component: 'UserSelect',
  componentProps: {
    openType: 'drawer',      // 打开方式：drawer 或 modal
    width: '600px',          // 弹窗/抽屉宽度
    multiple: true,         // true=多选，false=单选
    title: '选择部门负责人',  // 弹窗/抽屉标题
  },
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

#### 3.5 开关字段（使用按钮样式）

```typescript
{
  fieldName: 'enabled',
  label: '是否启用',
  component: 'ApiDict',
  defaultValue: 1,
  rules: 'selectRequired',
  componentProps: {
    placeholder: '请选择是否启用',
    code: 'yes_no',
    isBtn: true,  // 按钮样式
    renderType: 'RadioGroup',
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

#### 3.6 表单布局规范

**根据 vben5-form 技能**：

```typescript
// 表单整体配置
{
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1',  // 12栅格
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',  // 默认单列
  },
}

// 单列字段（全宽）
{
  formItemClass: 'md:col-span-12 sm:col-span-1',
}

// 两列字段（半宽）
{
  formItemClass: 'md:col-span-6 sm:col-span-1',
}
```

#### 3.7 验证规则

```typescript
// 文本字段
rules: 'required';

// 下拉选择字段
rules: 'selectRequired';

// 数字字段
rules: 'required';
```

## 优化示例对照

### 完整示例：角色管理

**生成后（默认全是Input）**：

```typescript
// 表格列：全是Input
columns: [
  { type: 'checkbox', width: 60 },
  { field: 'id', title: '角色ID', minWidth: 80 },
  { field: 'name', title: '角色名称', minWidth: 80 },
  { field: 'code', title: '唯一编码', minWidth: 80 },
  { field: 'roleType', title: '角色类型', minWidth: 80 },  // AI 需要识别为字典
  { field: 'enabled', title: '是否启用', width: 80 },  // AI 需要识别为字典
  { field: 'sort', title: '排序', width: 80 },
]

// 搜索表单：空
searchFormSchemas: {
  schema: [],
}

// 表单字段：全是Input
{
  fieldName: 'roleType',
  label: '角色类型',
  component: 'Input',  // AI 需要改为 ApiDict
}
```

**AI 优化后**：

```typescript
// 表格列：智能识别字典字段和日期字段
columns: [
  { type: 'checkbox', width: 60 },
  { field: 'name', title: '角色名称', minWidth: 80 },  // 移除 id
  { field: 'code', title: '唯一编码', minWidth: 80 },
  {
    field: 'roleType',
    title: '角色类型',
    minWidth: 80,
    cellRender: {
      name: 'ApiDict',  // AI 识别为字典
      props: { code: 'sys_role_role_type' },
    },
  },
  {
    field: 'enabled',
    title: '是否启用',
    width: 80,
    cellRender: {
      name: 'ApiDict',  // AI 识别为字典
      props: { code: 'yes_no' },
    },
  },
  { field: 'sort', title: '排序', width: 80 },
  {
    field: 'createTime',
    title: '创建时间',
    minWidth: 160,
    cellRender: {  // AI 识别为日期字段
      name: 'DatePicker',
      props: { format: 'YYYY-MM-DD HH:mm:ss', valueFormat: 'YYYY-MM-DD HH:mm:ss' },
    },
  },
  { width: 250, title: '操作', slots: { default: 'ACTION' }, fixed: 'right' },
]

// 搜索表单：AI 添加常用搜索字段
searchFormSchemas: {
  schema: [
    { component: 'Input', fieldName: 'm_LIKE_name', label: '角色名称', componentProps: { placeholder: '请输入角色名称', allowClear: true } },
    {
      component: 'ApiDict',  // AI 识别 enabled 为 yes_no 字典
      fieldName: 'm_EQ_enabled',  // yes_no 使用 m_EQ_ 单选
      label: '是否启用',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        code: 'yes_no',
        renderType: 'Select',  // 统一使用 Select
        // 不需要 mode: 'multiple'
      },
    },
    {
      component: 'ApiDict',  // AI 识别 roleType 为非 yes_no 字典
      fieldName: 'm_IN_roleType',  // 其他字典使用 m_IN_ 多选
      label: '角色类型',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        code: 'sys_role_role_type',
        renderType: 'Select',  // 统一使用 Select
        mode: 'multiple',  // 多选模式
      },
    },
  ],
}

// 表单字段：AI 识别字典字段和关联字段
{
  fieldName: 'roleType',
  label: '角色类型',
  component: 'ApiDict',  // AI 改为 ApiDict
  rules: 'selectRequired',
  componentProps: {
    placeholder: '请选择角色类型',
    allowClear: true,
    code: 'sys_role_role_type',  // AI 根据表名和字段名生成
    renderType: 'Select',
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}

// AI 识别关联字段
{
  fieldName: 'userId',
  label: '用户',
  component: 'ApiSelect',  // AI 改为 ApiSelect
  rules: 'required',
  componentProps: {
    placeholder: '请选择用户',
    api: '/sys/user/select',  // 字符串路径
    params: {
      labelKey: 'name',
      valueKey: 'id',
    },
    cache: true,
  } as any,
  formItemClass: 'md:col-span-6 sm:col-span-1',
}
```

## 优化检查清单

完成优化后，检查以下项目：

### 表格列

- [ ] 移除了 id 字段
- [ ] 移除了 createUser, updateUser 系统字段
- [ ] 枚举字段使用 cellRender + ApiDict
- [ ] 日期字段使用 formatter
- [ ] 操作列固定在右侧

### 搜索表单

- [ ] 配置了 2-4 个搜索字段
- [ ] 没有配置 formItemClass
- [ ] 没有配置 rules
- [ ] 枚举字段使用 ApiDict + m*EQ*
- [ ] 文本字段使用 m*LIKE*

### 表单字段

- [ ] 系统字段设置了 dependencies.show: false
- [ ] 字典字段使用 ApiDict
- [ ] ApiDict 配置完整（code, renderType, placeholder）
- [ ] 关联字段使用 ApiSelect + 字符串 API 路径
- [ ] ApiSelect 使用 params.labelKey/valueKey（不使用 labelField/valueField）
- [ ] 必填字段配置了 rules
- [ ] 表单布局合理（col-span-6 或 col-span-12）

## 参考文档

- [Vben5 表单使用技能](../vben5-form/SKILL.md)
- [Vben5 表格使用技能](../vben5-grid/SKILL.md)
- [CRUD 技能文档](../crud/SKILL.md)
- [元数据配置文档](../crud/metadata-config.md)
- [新增 Schema 组件技能](../add-schema-component/SKILL.md)
- [同步表单设计器技能](../sync-form-designer/SKILL.md)
- [生成 Schema 技能](../generate-schema/SKILL.md)

## 项目参考样例

- `apps/web-antd/src/views/sys/role/schemas/index.ts` - 角色管理（优质样例）
