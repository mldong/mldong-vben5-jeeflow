---
name: crud
description: 使用项目的代码生成工具生成CRUD（增删改查）代码。当创建新的CRUD功能、生成API接口、创建列表页/详情页/表单页，或用户提到代码生成、CRUD操作、基于表格的功能时使用此技能。
---

# CRUD 代码生成

本项目在 `generate` 目录下内置了一个代码生成工具，可以根据数据库表结构元数据自动生成完整的CRUD代码。

## 快速参考

### 常用命令

```bash
# 基础用法（使用配置文件）
cd generate && node main.mjs -t table_name

# 指定模块名
cd generate && node main.mjs -t stu_student -m biz

# 临时指定 API 地址
cd generate && node main.mjs -t table_name -u http://localhost:18080/dev/schema/getByTableName

# 使用临时凭证
cd generate && node main.mjs -t table_name -i admin -s 123456

# 覆盖已生成的文件
cd generate && node main.mjs -t table_name -c 1
```

### 参数速查表

| 参数 | 别名 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| `--tableName` | `-t` | ✅ | 表名称 | `-t stu_student` |
| `--module` | `-m` | ❌ | 模块名称 | `-m biz` |
| `--api-url` | `-u` | ❌ | API 地址 | `-u http://localhost:18080/...` |
| `--app-id` | `-i` | ❌ | 应用 ID | `-i admin` |
| `--app-secret` | `-s` | ❌ | 应用密钥 | `-s 123456` |
| `--cover` | `-c` | ❌ | 覆盖模式 | `-c 1` (强制覆盖) |
| `--data` | `-d` | ❌ | 仅生成元数据 | `-d 1` (仅 schemas) |

---

## 完整开发流程

### 流程概述

```
数据库设计 → 导入表结构 → 二次维护元数据 → 生成代码 → 检查优化 → 测试完善
```

### 第一步：数据库设计

在后端数据库中设计好表结构，包括：
- 表名（如：`sys_user`）
- 字段定义（字段名、类型、注释、默认值等）
- 主键、索引等

### 第二步：导入表结构到数据模型

1. 进入系统：**在线开发 → 数据模型**
2. 点击**导入**按钮
3. 从数据库表列表中选择要导入的表（支持多选）
4. 选择所属分组
5. 确认导入

### 第三步：二次维护元数据（核心步骤）

导入表结构后，需要在页面上进行二次维护，完善元数据信息：

#### 3.1 编辑数据模型基本信息

点击数据模型列表中的**编辑**按钮，配置：

**基础信息：**
- 表名称、表注释
- 所属分组、表类型
- 表单类型（弹窗/抽屉）
- 弹窗/抽屉宽度（如：500px、50%）
- 是否树形结构
- 图标、排序

**布局属性：**
- 表单布局（horizontal/vertical/inline）
- 搜索表单布局
- 标签宽度、对齐方式
- 搜索标签宽度、对齐方式

**扩展属性：**
- 菜单标题
- 异步元数据（建议选“异步”，进入页面会重新获取元数据）
- 隐藏菜单
- 忽略同步
- 是否生成路由
- 默认功能权限（list/save/remove/update/detail/export/advSearch/importTo/downloadImportTemplate）
- 自定义权限
- 自定义接口
- 操作按钮配置

#### 3.2 维护模型字段

点击数据模型列表中的**模型字段**按钮，对每个字段进行详细配置：

**字段基本属性：**
- 字段名、字段注释
- 数据类型、组件类型（Input/Select/DatePicker等）
- 是否必填、是否可搜索
- 列表显示/隐藏
- 表单显示/隐藏（新增/编辑/详情）

**组件特定属性：**
- 通过 `ext` 字段配置，格式：`<组件名>_<属性名>`
- 例如：`Select_options`（下拉选项）、`ApiSelect_api`（API地址）
- 占位符、默认值
- 数据格式化规则

**字段排序：**
- 支持拖拽调整字段顺序
- 影响表单和列表中的显示顺序

#### 3.3 调整搜索和列表字段

点击**调整搜索/列表排序**按钮：
- 选择要在搜索表单中显示的字段
- 选择要在列表中显示的字段
- 调整字段顺序

#### 3.4 表单设计（可选）

点击**表单设计**按钮，使用可视化表单设计器：
- 拖拽组件布局
- 配置表单字段排列
- 设置分组、分步等

### 第四步：预览元数据

在生成代码前，可以预览完整的元数据：

**方式一：通过页面预览**
- 点击数据模型列表中的**预览**按钮
- 查看完整的 JSON 元数据结构

**方式二：通过代码生成器自动获取**
- 代码生成器会自动调用 `GET /dev/schema/getByTableName?tableName=表名` 获取元数据
- 无需手动调用

### 第五步：生成 CRUD 代码

元数据维护完善后，运行代码生成器：

```bash
cd generate
node main.mjs -t <tableName> [-m <module>] [-u <api-url>] [-i <app-id>] [-s <app-secret>] [-c <cover>] [-d <dataOnly>]
```

**参数说明：**
- `-t, --tableName`（必填）：表名称，多个表用逗号分隔
- `-m, --module`（可选）：模块名称（如 biz、sys 等），不指定则使用表前缀
- `-u, --api-url`（可选）：API 地址，覆盖配置文件中的 apiUrl
- `-i, --app-id`（可选）：应用 ID，覆盖配置文件中的 appId
- `-s, --app-secret`（可选）：应用密钥，覆盖配置文件中的 appSecret
- `-c, --cover`（可选）：覆盖模式
  - `0`（默认）：不覆盖已存在的文件
  - `1`：强制覆盖所有文件
  - `2`：仅覆盖自定义组件
- `-d, --data`（可选）：仅生成元数据
  - `0`（默认）：生成所有文件
  - `1`：仅生成元数据 schemas

**⚠️ 数据模型不存在时的引导**：

如果表结构尚未导入元数据系统，代码生成器会给出友好提示，引导您手动导入：

```
========================================
⚠️  数据模型 biz_student 不存在
========================================
请先在后端管理系统中导入表结构：
  1. 进入：在线开发 → 数据模型
  2. 点击“导入”按钮
  3. 选择表：biz_student
  4. 选择所属分组并确认
  5. 完善元数据配置（字段组件、搜索字段等）

导入完成后，重新执行命令：
  node main.mjs -t biz_student
========================================
```

**手动导入流程**：

| 步骤 | 操作 | 说明 |
|------|------|------|
| 1️⃣ | **进入数据模型** | 在线开发 → 数据模型 |
| 2️⃣ | **导入表结构** | 点击“导入”按钮，从数据库选择表 |
| 3️⃣ | **维护元数据** | 配置字段组件、字典、搜索字段等 |
| 4️⃣ | **生成代码** | 重新运行代码生成命令 |

**可能遇到的错误**：

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| 数据模型不存在 | 表未导入到元数据系统 | 按提示手动导入 |
| 后端服务未运行 | 无法连接到 localhost:18080 | 启动后端服务 |
| 网络连接问题 | 请求超时或失败 | 检查网络配置 |

**执行示例**：

```bash
# 场晧1：数据模型已存在
cd generate && node main.mjs -t biz_student
# → 直接生成代码

# 场晧2：数据模型不存在（引导导入）
cd generate && node main.mjs -t biz_student
# → 显示导入引导提示

# 场晧3：批量生成多个表
cd generate && node main.mjs -t biz_student,biz_class,biz_teacher
# → 依次处理每个表
```

### 🔧 高级用法

**场景 4：指定模块名（表前缀与模块不一致）**

当表名是 `stu_student`，但需要生成到 `biz` 模块时：

```bash
cd generate && node main.mjs -t stu_student -m biz
```

生成结果：
- API 文件：`src/api/biz/student.ts`
- 视图文件：`src/views/biz/student/`
- 接口路径：`/biz/student/*`
- 函数名：`bizStudentPage`, `bizStudentSave` 等

**场景 5：临时使用不同的 API 地址**

从 `vite.config.mts` 动态读取 API 地址：

```bash
# 方式1：直接指定 API 地址
cd generate && node main.mjs -t stu_student -m biz \
  -u http://localhost:18080/dev/schema/getByTableName

# 方式2：从环境变量读取
cd generate && node main.mjs -t stu_student -m biz \
  -u "$API_URL"
```

**场景 6：使用临时凭证**

测试环境或临时账号：

```bash
cd generate && node main.mjs -t stu_student -m biz \
  -u http://test.example.com/api \
  -i test_user \
  -s test_password
```

**场景 7：完整参数示例**

```bash
cd generate && node main.mjs \
  -t stu_student \
  -m biz \
  -u http://localhost:18080/dev/schema/getByTableName \
  -i admin \
  -s 123456 \
  -c 1
```

### ⚙️ 配置优先级

```
命令行参数 > 配置文件 (generate/config/default.json)
```

- 如果提供了命令行参数（如 `-u`、`-i`、`-s`），则使用命令行参数
- 否则使用 `default.json` 中的配置
- 建议：日常开发使用配置文件，特殊场景（测试、多环境）使用命令行参数

### 第六步：检查并优化生成的代码

代码生成后，使用 **[schemas 优化技能](../schemas-optimization/SKILL.md)** 进行优化：

```
使用 schemas-optimization 技能优化 schemas/index.ts
```

**优化要点**：
1. **表格列**：
   - 移除 id 字段
   - 字典字段使用 `cellRender + ApiDict`（根据字段名智能识别）
   - 日期字段使用 `cellRender + DatePicker`（**不使用 formatter**）
   - 移除系统字段（createUser, updateUser）

2. **搜索表单**：
   - 添加 2-4 个搜索字段
   - 字典字段使用 ApiDict
   - `yes_no` 字典使用 `m_EQ_`（单选）
   - **其他字典使用 `m_IN_`（多选）+ `mode: 'multiple'`**
   - renderType 统一使用 `Select`

3. **表单字段**：
   - 字典字段使用 ApiDict（根据字段名智能识别）
   - `is` 开头字段使用 `yes_no` 字典
   - 完善配置（code, renderType, placeholder）

**详细优化步骤请参考**：[schemas-optimization/SKILL.md](../schemas-optimization/SKILL.md)

> 💡 **提示**：schemas 优化技能是独立的，可以反复使用，也可以用于其他场景的 schemas 优化。

代码生成后，**必须**检查并优化 `schemas/index.ts` 文件，根据实际需求调整：

#### 6.1 代码生成器的限制

**⚠️ 重要说明**：
1. **代码生成器不识别 ApiDict 组件**：即使元数据中配置了 `ApiDict`，生成的代码仍然是 `Input` 或其他基础组件
2. **必须手动调整组件类型**：生成后需要根据字段类型手动修改为正确的组件
3. **id 字段默认显示在列表上**：需要手动移除

**这是正常的开发流程**：
- 代码生成器只生成基础骨架
- 开发者根据实际情况优化组件类型和配置
- 这也是为什么需要“检查优化”这一步

#### 6.2 检查要点

1. **表格列配置** (`gridSchemas.columns`)
   - ✅ **移除 id 字段**（一般不在列表显示）
   - ✅ 移除不必要的系统字段（createUser, updateUser）
   - ✅ 调整列宽（minWidth）使展示更合理
   - ✅ **枚举字段使用 cellRender + ApiDict**（推荐）或 formatter：
     ```typescript
     // 方式1：使用 ApiDict（推荐，支持后端字典）
     {
       field: 'roleType',
       title: '角色类型',
       minWidth: 80,
       cellRender: {
         name: 'ApiDict',
         props: {
           code: 'sys_role_role_type',  // 字典编码
         },
       },
     }
     
     // 方式2：使用 formatter（固定枚举）
     {
       field: 'gender',
       title: '性别',
       minWidth: 80,
       formatter: ({ cellValue }) => {
         const map = { 1: '男', 2: '女' };
         return cellValue ? map[cellValue] || '-' : '-';
       },
     }
     ```
   - ✅ **日期字段添加 formatter** 处理空值：`formatter: ({ cellValue }) => cellValue || '-'`
   - ✅ 操作列固定在右侧（fixed: 'right'）

2. **搜索表单** (`searchFormSchemas.schema`)
   - ✅ 只保留常用搜索字段（建议不超过4个）
   - ✅ 文本字段使用 Input，支持模糊搜索（`m_LIKE_字段名`）
   - ✅ **枚举字段使用 ApiDict，支持精确搜索（`m_EQ_字段名`）**
   - ✅ 枚举字段配置：`renderType: 'Select'`
   - ✅ 添加 `allowClear: true` 支持清空
   - ✅ **不要配置 `formItemClass`**，搜索表单有自己的布局方式
   - ✅ **不要配置 `rules`**，搜索表单不需要验证

3. **表单字段** (`formSchamas.schema`)
   - ✅ **字典字段使用 ApiDict**（如 roleType、enabled 等）
   - ✅ **ApiDict 配置格式**：
     ```typescript
     {
       component: 'ApiDict',
       componentProps: {
         code: 'sys_role_role_type',  // 字典编码：应用_模块_字段
         renderType: 'Select',  // 或 RadioGroup
         isBtn: true,  // 可选：使用按钮样式
       }
     }
     ```
   - ✅ 设置正确的组件类型（参考[元数据配置文档](./metadata-config.md)）
   - ✅ 必填字段添加 `rules: 'required'` 或 `rules: 'selectRequired'`
   - ✅ 调整表单布局（col-span-6 两列，col-span-12 单列）
   - ✅ 隐藏系统字段（使用 dependencies.show: false）
   - ✅ 设置合理的 placeholder、allowClear 等属性

#### 6.3 常见优化示例

**示例1：移除 id 字段**
```typescript
// ❌ 生成后（默认包含id）
columns: [
  { type: 'checkbox', width: 60 },
  {
    field: 'id',
    title: '主键',
    minWidth: 80,
  },
  // ... 其他字段
]

// ✅ 优化后（移除id）
columns: [
  { type: 'checkbox', width: 60 },
  {
    field: 'name',
    title: '角色名称',
    minWidth: 120,
  },
  // ... 其他字段
]
```

**示例2：枚举字段使用 cellRender + ApiDict**
```typescript
// ❌ 生成后（默认是Input或Select硬编码）
{
  field: 'roleType',
  title: '角色类型',
  minWidth: 80,
  cellRender: {
    name: 'Select',
    options: [
      { label: '系统角色', value: 1 },
      { label: '业务角色', value: 2 },
    ],
  },
}

// ✅ 优化后（使用ApiDict）
{
  field: 'roleType',
  title: '角色类型',
  minWidth: 80,
  cellRender: {
    name: 'ApiDict',
    props: {
      code: 'sys_role_role_type',  // 字典编码
    },
  },
}
```

**示例3：修改表单字段为 ApiDict**

```typescript
// ❌ 生成后（使用Select硬编码options）
{
  fieldName: 'roleType',
  label: '角色类型',
  component: 'Select',
  rules: 'selectRequired',
  componentProps: {
    placeholder: '请选择角色类型',
    allowClear: true,
    options: [
      { label: '系统角色', value: 1 },
      { label: '业务角色', value: 2 },
    ],
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}

// ✅ 优化后（使用ApiDict）
{
  fieldName: 'roleType',
  label: '角色类型',
  component: 'ApiDict',
  rules: 'selectRequired',
  componentProps: {
    placeholder: '请选择角色类型',
    allowClear: true,
    code: 'sys_role_role_type',  // 字典编码
    renderType: 'Select',
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**说明**：
- 表单中的 ApiDict 配置更完整，包含 placeholder、allowClear、renderType
- 字典字段推荐使用 `selectRequired` 规则

**示例4：开关字段使用 ApiDict + 按钮样式**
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
    isBtn: true,  // 使用按钮样式
    renderType: 'RadioGroup',
  } as any,
  formItemClass: 'md:col-span-12 sm:col-span-1',
}
```

**示例5：搜索表单枚举字段（使用 ApiDict）**
```typescript
// ❌ 生成后（使用Select硬编码）
{
  component: 'Select',
  fieldName: 'm_EQ_enabled',
  label: '是否启用',
  componentProps: {
    placeholder: '请选择',
    allowClear: true,
    options: [
      { label: '启用', value: 1 },
      { label: '禁用', value: 0 },
    ],
  },
}

// ✅ 优化后（使用ApiDict）
{
  component: 'ApiDict',
  fieldName: 'm_EQ_enabled',
  label: '是否启用',
  componentProps: {
    placeholder: '请选择',
    allowClear: true,
    code: 'yes_no',
    renderType: 'Select',
  },
}
```

**示例6：搜索表单配置（正确）**

```typescript
// ✅ 正确：不配置 formItemClass
{
  component: 'Input',
  fieldName: 'm_LIKE_name',
  label: '角色名称',
  componentProps: {
    placeholder: '请输入角色名称',
    allowClear: true,
  },
}

// ❌ 错误：不要配置 formItemClass
{
  component: 'Input',
  fieldName: 'm_LIKE_name',
  label: '角色名称',
  formItemClass: 'md:col-span-6', // 删除这行
  componentProps: {
    placeholder: '请输入角色名称',
  },
}
```

**示例7：移除系统字段**
```typescript
// ❌ 生成后（包含createUser和updateUser）
columns: [
  { field: 'createTime', title: '创建时间', minWidth: 160 },
  {
    field: 'createUser',  // 删除
    title: '创建用户',
    minWidth: 100,
  },
  {
    field: 'updateTime',  // 删除
    title: '更新时间',
    minWidth: 160,
  },
  {
    field: 'updateUser',  // 删除
    title: '更新用户',
    minWidth: 100,
  },
]

// ✅ 优化后（移除系统字段）
columns: [
  { field: 'createTime', title: '创建时间', minWidth: 160 },
]
```

#### 6.3 组件选择参考

> 💡 **重要**：项目的表单组件和回显组件使用相同的配置。在 schemas 中配置好组件后，表单页和详情页会自动使用对应的组件进行渲染。

| 字段类型 | 组件类型 | 说明 | 配置要点 |
|----------|----------|------|----------|
| 单行文本 | Input | 默认文本输入/显示 | 可配置 maxlength, type |
| 多行文本 | Textarea | 多行文本输入/显示 | 可配置 rows, maxlength, showCount |
| 数字 | InputNumber | 数字输入/显示 | 可配置 min, max, precision |
| 密码 | InputPassword | 密码输入 | 可配置 strength, maxlength |
| 日期 | DatePicker | 日期选择/显示 | 可配置 format, valueFormat |
| 日期范围 | RangePicker | 日期范围选择/显示 | 可配置 format, showTime |
| **业务字典** | **ApiDict** | **字典选择/显示（推荐）** | **需配置 code, renderType** |
| 单选枚举 | RadioGroup | 单选/显示 | 需配置 options（仅固定枚举） |
| 多选枚举 | CheckboxGroup | 多选/显示 | 需配置 options（仅固定枚举） |
| 下拉选择 | Select | 下拉选择/显示 | 可配置 options, mode（仅固定枚举） |
| 开关 | Switch | 开关状态 | 可配置 checkedValue, unCheckedValue |
| 远程下拉 | ApiSelect | 远程数据选择/显示 | 需配置 api, labelField, valueField |
| 远程单选 | ApiRadioGroup | 远程单选/显示 | 配置同 ApiSelect |
| 远程多选 | ApiCheckboxGroup | 远程多选/显示 | 配置同 ApiSelect |
| 级联选择 | ApiCascader | 级联选择/显示 | 需配置 api, childrenField |
| 树形选择 | ApiTreeSelect | 树形选择/显示 | 配置同 ApiCascader |
| 附件 | Upload | 文件上传/显示 | 需配置 action, maxSize, maxNumber |
| 图标 | IconPicker | 图标选择/显示 | 无需特殊配置 |
| 关联表 | TableLink | 关联表格/显示 | 需配置 tableName, labelField |

**搜索组件选择**：
- 文本字段：Input（支持模糊搜索 `m_LIKE_字段名`）
- 枚举字段：Select（支持精确搜索 `m_EQ_字段名`）
- 日期字段：RangePicker（支持范围搜索 `m_BETWEEN_字段名`）
- 数字字段：InputNumber（支持精确或范围搜索）

> 📖 **详细配置参考**：[元数据配置文档](./metadata-config.md)

### 第七步：测试和完善

1. 检查生成的文件是否正确
2. 在应用中测试 CRUD 功能
3. 根据实际需求微调代码
4. 提交代码

---

## 快速开始（已维护好元数据的情况）

### 1. 前置条件

确保以下配置已完成：
- 在 `generate/config/default.json` 中配置了API地址
- 有有效的 `appId` 和 `appSecret` 用于认证
- 目标表结构在后端系统中已存在

### 2. 生成 CRUD 代码

**在项目根目录下运行代码生成器**：

```bash
# 进入 generate 目录
cd generate

# 执行生成命令
node main.mjs -t <tableName>
```

**⚠️ 重要提示**：
- 必须在 `generate` 目录下执行命令
- 生成路径由 `generate/config/default.json` 中的 `templates` 配置决定
- 默认生成到 `apps/web-antd/` 目录下

**参数说明：**
- `-t, --tableName`（必填）：表名称，多个表用逗号分隔
- `-c, --cover`（可选）：覆盖模式
  - `0`（默认）：不覆盖已存在的文件
  - `1`：强制覆盖所有文件
  - `2`：仅覆盖自定义组件
- `-d, --data`（可选）：仅生成元数据
  - `0`（默认）：生成所有文件
  - `1`：仅生成元数据 schemas

### 3. 使用示例

```bash
# 进入 generate 目录
cd generate

# 生成单个表的CRUD
node main.mjs -t biz_student

# 生成多个表的CRUD
node main.mjs -t sys_user,sys_role,sys_dept

# 强制覆盖已存在的文件
node main.mjs -t biz_student -c 1

# 仅生成元数据
node main.mjs -t biz_student -d 1
```

### 4. 生成的文件位置

生成完成后，文件会自动生成到以下目录：

```
apps/web-antd/
├── src/api/biz/
│   └── student.ts                    # API接口文件
└── src/views/biz/
    ├── schema/                        # 数据模型管理
    ├── schema-group/                  # 数据模型分组
    ├── schema-field/                  # 数据模型字段
    └── <kebab-case表名>/             # 业务模块（如 student）
        ├── index.vue                  # 列表页
        ├── form.vue                   # 表单页
        ├── detail.vue                 # 详情页
        └── schemas/
            └── index.ts               # 元数据配置
```

**路径说明**：
- `biz` 来自表名 `biz_student` 的前缀（模块名）
- `<kebab-case表名>` 来自表名的后缀（kebab-case 格式，如 `biz_student` → `student`）
- `biz/schema`、`biz/schema-group`、`biz/schema-field` 是系统内置的数据模型管理模块

**Vben5 命名规范**：
- 目录名使用 kebab-case（如 `schema-field`）
- 文件名使用 kebab-case（如 `schema-group.ts`）
- 组件名使用 PascalCase（如 `SchemaField`）

## 完整的优化流程

### 优化步骤

代码生成后，按以下步骤优化 `schemas/index.ts`：

1. **优化表格列配置**（gridSchemas.columns）
   - 移除 id 字段
   - 字典字段使用 `cellRender + ApiDict`
   - 日期字段使用 `cellRender + DatePicker`
   - 移除 createUser, updateUser 系统字段

2. **添加搜索表单**（searchFormSchemas.schema）
   - 添加 2-4 个常用搜索字段
   - 文本字段：`m_LIKE_字段名` + Input
   - yes_no 字典：`m_EQ_字段名` + ApiDict（单选）
   - 其他字典：`m_IN_字段名` + ApiDict + mode: 'multiple'（多选）
   - 不配置 formItemClass 和 rules

3. **优化表单字段**（formSchamas.schema）
   - 字典字段使用 ApiDict（根据字段名智能识别）
   - `is` 开头字段使用 `yes_no` 字典
   - 设置 rules: 'required'（必填字段）
   - 设置 formItemClass（md:col-span-6 两列）
   - 隐藏 id 字段（dependencies.show: false）

### 优化示例对照表

| 优化项 | 生成后 | 优化后 |
|--------|--------|--------|
| id 字段 | 显示在列表 | 移除 |
| 字典列 | cellRender + Input | cellRender + ApiDict |
| 日期列 | cellRender + Input | cellRender + DatePicker |
| 系统字段 | createUser, updateUser | 移除 |
| 搜索表单 | 空 | 2-4个字段 |
| 搜索yes_no | 空 | m_EQ_ + ApiDict（单选） |
| 搜索其他字典 | 空 | m_IN_ + ApiDict + mode: 'multiple'（多选） |
| 字典表单 | Input | ApiDict |
| is开头字段 | Input | ApiDict + yes_no |

---

## 生成的文件结构

生成器会根据 `generate/templates/<theme>/` 目录下的模板创建以下文件：

```
apps/web-<theme>/
├── src/api/<moduleName>/
│   └── <kebabCaseName>.ts          # API接口文件
└── src/views/<moduleName>/<kebabCaseName>/
    ├── index.vue                    # 列表页（包含搜索、表格、操作）
    ├── form.vue                     # 表单页（新增/编辑弹窗）
    ├── detail.vue                   # 详情页（查看记录详情）
    └── schemas/
        └── index.ts                 # 表单/表格的元数据配置
```

**生成路径说明：**
- 目标路径由模板配置中的 `targetPath` 和 `targetFileName` 决定
- 使用模板变量动态生成：`apps/web-<{config.theme}>/src/views/<{moduleName}>/<{kebabCaseName}>`
- `config.theme` 来自 `generate/config/default.json` 的配置

## 模板配置

模板在 `generate/config/default.json` 中配置：

```json
{
  "apiUrl": "https://flow.mldong.com/api/dev/schema/getByTableName",
  "theme": "antd",
  "appId": "admin",
  "appSecret": "123456",
  "templates": [
    {
      "name": "接口模板",
      "selected": true,
      "templateFile": "api.art",
      "targetPath": "apps/web-<{config.theme}>/src/api/<{moduleName}>",
      "targetFileName": "<{kebabCaseName}>.ts"
    }
    // ... more templates
  ]
}
```

**模板变量：**
- `<{moduleName}>`：模块名称，来自元数据
- `<{tableCamelName}>`：表名的驼峰命名
- `<{kebabCaseName}>`：表名的短横线命名（自动生成）
- `<{config.theme}>`：主题配置

## 元数据维护最佳实践

### 数据模型配置建议

1. **异步 vs 同步元数据**
   - 推荐选择**异步**：进入页面时会通过接口重新获取最新元数据
   - 选择同步：只使用代码生成的本地元数据，适合元数据不再变化的场景

2. **功能权限配置**
   - 根据实际需求勾选需要的功能
   - 不需要导入功能就去掉 `importTo` 和 `downloadImportTemplate`
   - 不需要高级搜索就去掉 `advSearch`

3. **表单布局**
   - 字段少（<10个）：使用 `horizontal` 水平布局
   - 字段多（≥10个）：使用 `vertical` 垂直布局
   - 简单搜索：使用 `inline` 内联布局

### 字段配置建议

1. **组件选择原则**
   - 短文本：`Input`
   - 长文本：`Textarea`
   - 数字：`InputNumber`
   - 日期：`DatePicker` / `RangePicker`
   - **业务字典**：`ApiDict`（推荐，通过后端字典表管理）
     - 字典编码规范：`表名_字段名`（如：`biz_student_gender`）
     - `renderType`：`RadioGroup`（选项少）或 `Select`（选项多）
   - **系统字典**：`ApiDict`（如 `sys_yes_no`、`sys_normal_disable`）
   - 固定枚举：`RadioGroup` / `Select`（仅用于不常变化的系统级枚举）
   - 多选：`CheckboxGroup` / `Select(multiple)`
   - 关联数据：`ApiSelect` / `ApiTreeSelect` / `ApiCascader`
   - 开关：`Switch`
   - 文件上传：`Upload`

2. **搜索字段配置**
   - 只配置常用的搜索条件（2-5个）
   - 文本搜索使用 `m_LIKE_字段名`
   - 精确匹配使用 `m_EQ_字段名`
   - 范围搜索使用 `m_BETWEEN_字段名`（日期范围）
   - 字典字段搜索：直接使用 `ApiDict` 组件，系统会自动处理

3. **字典字段配置最佳实践**

   **业务字典**（推荐）：
   ```json
   {
     "component": "ApiDict",
     "variable": "{\"code\":\"biz_student_gender\",\"dataType\":\"number\",\"renderType\":\"RadioGroup\"}"
   }
   ```
   - 字典编码：`表名_字段名`
   - 优点：后端统一管理，可随时修改，无需重新部署前端
   - 适用场景：性别、状态、类型等业务相关字典

   **系统字典**：
   ```json
   {
     "component": "ApiDict",
     "variable": "{\"code\":\"sys_yes_no\",\"dataType\":\"number\",\"renderType\":\"RadioGroup\"}"
   }
   ```
   - 常用系统字典：`sys_yes_no`、`sys_normal_disable`、`sys_user_sex`

   **固定枚举**（不推荐）：
   ```json
   {
     "component": "Select",
     "variable": "{\"options\":[{\"label\":\"选项1\",\"value\":1}]}"
   }
   ```
   - 仅用于不常变化的系统级枚举
   - 缺点：修改选项需要重新部署前端

4. **列表字段配置**
   - 显示关键信息即可（5-10个字段）
   - 操作列固定在右侧
   - 复选列用于批量操作

4. **组件属性配置**
   - 使用 `ext` 字段存储组件特定属性
   - 格式：`<组件名>_<属性名>`
   - 例如：
     ```json
     {
       "Select_options": [
         {"label": "选项1", "value": "1"}
       ],
       "ApiSelect_api": "/api/users/select",
       "placeholder": "请选择用户"
     }
     ```

### 常见问题处理

1. **字段不显示**
   - 检查 `listHide`（列表隐藏）或 `addHide`/`editHide`（表单隐藏）配置
   - 确认字段在搜索/列表配置中已选中

2. **组件不生效**
   - 检查组件名称是否正确
   - 确认 `ext` 中的属性配置格式正确
   - 查看控制台是否有错误信息

3. **搜索条件无效**
   - 确认搜索字段已配置 `searchComponentProps`
   - 检查字段名格式：`m_LIKE_字段名` 或 `m_EQ_字段名`

---

## 工作流程

### 场景一：从零开始创建 CRUD 功能

1. **设计数据库表**：在后端数据库中创建表结构
2. **导入表结构**：
   - 进入“在线开发 → 数据模型”
   - 点击“导入”按钮
   - 选择要导入的数据库表
   - 选择所属分组并确认
3. **编辑数据模型**：
   - 点击“编辑”按钮
   - 配置基础信息、布局属性、扩展属性
   - 保存
4. **维护模型字段**：
   - 点击“模型字段”按钮
   - 为每个字段配置组件类型、验证规则、显示/隐藏等
   - 拖拽调整字段顺序
   - 保存
5. **调整搜索和列表**：
   - 点击“调整搜索/列表排序”
   - 选择搜索字段和列表字段
   - 调整顺序并保存
6. **预览元数据**：
   - 点击“预览”按钮
   - 确认元数据配置正确
7. **生成代码**：
   ```bash
   cd generate
   node main.mjs -t 表名
   ```
8. **测试功能**：在应用中测试生成的 CRUD 页面
9. **微调完善**：根据实际需求调整生成的代码

### 场景二：基于已有元数据生成代码

1. **确认元数据已维护**：
   - 在“数据模型”中能查到对应表
   - 字段配置完善
   - 搜索和列表字段已配置
2. **获取元数据验证**：
   ```bash
   # 通过接口验证
   GET /dev/schema/getByTableName?tableName=表名
   ```
3. **生成代码**：
   ```bash
   cd generate
   node main.mjs -t 表名
   ```
4. **测试和提交**

### 场景三：批量生成多个模块

```bash
# 一次性生成多个表的CRUD代码
node main.mjs -t sys_user,sys_role,sys_dept,sys_menu

# 强制覆盖所有文件
node main.mjs -t sys_user,sys_role -c 1
```

## 自定义组件

生成器支持自定义组件：
- 自动在 `components/form|view/` 目录下创建自定义表单/视图组件
- 通过元数据的 `ext` 字段配置组件属性
- 组件特定属性使用前缀格式：`<组件名称>_<属性名>`

## 重要说明

- 生成的文件遵循 Vben5 管理框架的约定
- API 调用遵循项目的请求客户端模式
- 表单使用框架的 form-ui 组件
- 表格使用框架的 table 组件，内置分页功能
- 部署到生产环境前务必测试生成的代码

## 📚 相关文档

- [元数据配置参考](./metadata-config.md)：详细的组件配置说明
- [代码生成模板](../../generate/templates/)：art-template 模板文件
- [模板配置](../../generate/config/default.json)：生成路径和主题配置

---

## 常见问题

### 元数据维护阶段

**问题：找不到表结构**
- 确认数据库表已创建
- 检查 `generate/config/default.json` 中的 API 地址和认证信息
- 确认后端服务正在运行

**问题：导入表后看不到字段**
- 导入后需要等待后端同步表结构
- 刷新页面重新查看
- 检查后端日志是否有错误

**问题：字段配置不生效**
- 确认字段配置已保存
- 检查字段名是否正确
- 如果是异步元数据，进入页面会自动获取最新配置

### 代码生成阶段

**问题：文件未生成**
- 检查文件是否已存在（使用 `-c 1` 强制覆盖）
- 验证模板文件是否存在于 `generate/templates/<theme>/`
- 查看控制台输出的错误信息
- 确认元数据已正确维护

**问题：生成的主题不对**
- 检查 `generate/config/default.json` 中的 `theme` 设置
- 元数据可以通过 `ext.theme` 字段覆盖主题配置

**问题：生成的代码有误**
- 检查元数据中的字段配置是否正确
- 确认组件类型和属性配置无误
- 查看生成的 schemas 文件是否合理

### 运行阶段

**问题：页面空白或报错**
- 检查浏览器控制台错误信息
- 确认 API 接口能正常返回数据
- 验证元数据配置是否完整

**问题：表单验证不生效**
- 检查字段的 `rules` 配置
- 确认组件类型支持验证
- 查看表单 schemas 配置

**问题：搜索条件无效**
- 确认搜索字段已配置
- 检查字段名格式：`m_LIKE_字段名` 或 `m_EQ_字段名`
- 验证后端接口是否支持对应搜索方式

---

## 接口参考

### 数据模型接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/dev/schema/page` | POST | 分页查询数据模型 |
| `/dev/schema/save` | POST | 添加数据模型 |
| `/dev/schema/update` | POST | 修改数据模型 |
| `/dev/schema/remove` | POST | 删除数据模型 |
| `/dev/schema/detail` | POST | 数据模型详情 |
| `/dev/schema/getByTableName` | GET | 根据表名获取元数据 |
| `/dev/schema/importTable` | POST | 导入数据库表 |
| `/dev/schema/dbTable` | POST | 获取数据库表列表 |
| `/dev/schema/updateListKeys` | POST | 更新列表字段 |
| `/dev/schema/updateSearchFormKeys` | POST | 更新搜索表单字段 |
| `/dev/schema/updateDesigner` | POST | 更新表单设计 |

### 模型字段接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/dev/schemaField/page` | POST | 分页查询模型字段 |
| `/dev/schemaField/save` | POST | 添加模型字段 |
| `/dev/schemaField/update` | POST | 修改模型字段 |
| `/dev/schemaField/remove` | POST | 删除模型字段 |
| `/dev/schemaField/detail` | POST | 模型字段详情 |
| `/dev/schemaField/updateSort` | POST | 更新字段排序 |

### 模型分组接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/dev/schemaGroup/page` | POST | 分页查询模型分组 |
| `/dev/schemaGroup/save` | POST | 添加模型分组 |
| `/dev/schemaGroup/update` | POST | 修改模型分组 |
| `/dev/schemaGroup/remove` | POST | 删除模型分组 |
| `/dev/schemaGroup/detail` | POST | 模型分组详情 |
| `/dev/schemaGroup/select` | GET | 获取模型分组下拉列表 |
