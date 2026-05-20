---
trigger: model_decision
description: 数据模型(dev/schema)三层数据结构定义，包括SchemaGroup/Schema/SchemaField完整字段、ext扩展配置规范、到vben5-form/grid的转换映射规则
---

# 数据模型数据结构规范

> 定义 `/dev/schema` 相关模块的数据结构，是数据模型配置转 vben5 form/grid 的核心契约

## 🏗️ 三层架构

```
SchemaGroup (分组)
  └── Schema (数据模型/表)
        └── SchemaField (模型字段)
```

---

## 一、SchemaGroup（数据模型分组）

**API 文件**: `src/api/dev/schema-group.ts`
**接口前缀**: `/dev/schemaGroup`

### 字段定义

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | number | - | 主键 |
| `name` | string | ✅ | 分组名称 |
| `code` | string | ✅ | 唯一编码 |
| `icon` | string | | 图标（Iconify 格式） |
| `sort` | number | | 排序 |
| `remark` | string | | 备注 |
| `createTime` | string | | 创建时间 |
| `updateTime` | string | | 更新时间 |

### API 函数

```typescript
devSchemaGroupPage(data)     // 分页查询
devSchemaGroupSave(data)     // 新增
devSchemaGroupUpdate(data)   // 修改
devSchemaGroupRemove(data)   // 删除
devSchemaGroupDetail(data)   // 详情
```

---

## 二、Schema（数据模型/表）

**API 文件**: `src/api/dev/schema.ts`
**接口前缀**: `/dev/schema`
**页面路径**: `src/views/dev/schema/`
**Store**: `src/store/schema.ts`（运行时缓存与转换）

### 基础字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | number | - | 主键 |
| `schemaGroupId` | number | | 所属分组 ID |
| `tableName` | string | ✅ | 表名称（蛇形，用于后端 /dev/schema/getByTableName 查询） |
| `remark` | string | ✅ | 表注释 |
| `tableType` | string | | 表类型，字典 `dev_schema_table_type` |
| `formType` | string | | 表单类型，字典 `dev_schema_form_type` |
| `isTree` | 0/1 | | 是否树 |
| `sort` | number | | 排序 |
| `icon` | string | | 图标（Iconify 格式） |
| `otherRemark` | string | | 额外说明 |
| `createTime` | string | | 创建时间 |
| `updateTime` | string | | 更新时间 |

### ext 扩展配置

| ext 字段 | 类型 | 默认值 | 说明 |
|----------|------|--------|------|
| `ext.dialogWidth` | string | | 弹窗/抽屉宽度，如 `500px`、`50%` |
| `ext.layout` | string | `horizontal` | 表单布局：`horizontal` / `vertical` / `inline` |
| `ext.searchLayout` | string | | 搜索表单布局 |
| `ext.labelWidth` | number | | 表单标签宽度 |
| `ext.labelAlign` | string | | 标签对齐：`left` / `right` |
| `ext.searchLabelWidth` | number | | 搜索标签宽度 |
| `ext.searchLabelAlign` | string | | 搜索标签对齐 |
| `ext.title` | string | | 菜单标题 |
| `ext.async` | boolean | `true` | 异步元数据（true=接口获取，false=本地代码） |
| `ext.hideMenu` | boolean | `false` | 隐藏菜单 |
| `ext.ignoreSync` | boolean | `true` | 忽略同步 |
| `ext.isCreateRoute` | boolean | `true` | 是否生成路由 |
| `ext.defaultAuthTypeList` | string[] | 见下 | 默认功能权限 |
| `ext.customAuthTypeList` | object[] | | 自定义权限 |
| `ext.customApiList` | object[] | | 自定义接口 |
| `ext.actions` | object[] | | 操作按钮配置 |

**defaultAuthTypeList 可选值**：

```
list, save, remove, update, detail, export, advSearch, importTo, downloadImportTemplate
```

### 特殊 API

```typescript
devSchemaGetByTableName(data)    // 根据 tableName 获取完整 schema（含 columns），GET 请求
devSchemaImportTable(data)       // 导入数据库表
devSchemaDbTable(data)           // 获取数据库表树
updateListKeys(data)             // 修改列表字段排序
updateSearchFormKeys(data)       // 修改搜索表单字段排序
```

> ⚠️ `devSchemaGetByTableName` 返回的 data 中包含 `columns` 数组（即该表的所有 SchemaField），这是运行时动态表单的核心数据源

---

## 三、SchemaField（模型字段）— 核心

**API 文件**: `src/api/dev/schema-field.ts`
**接口前缀**: `/dev/schemaField`
**页面路径**: `src/views/dev/schema-field/`

### 基础字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | number | - | 主键 |
| `schemaId` | number | ✅ | 所属数据模型 ID |
| `fieldName` | string | ✅ | 字段名称（蛇形，如 `user_name`） |
| `fieldCamelName` | string | | 驼峰字段名（运行时由后端注入，如 `userName`） |
| `remark` | string | ✅ | 字段注释 |
| `fieldSize` | number | | 字段长度 |
| `dataType` | string | | 数据类型，字典 `dev_schema_field_data_type` |
| `isPrimary` | 0/1 | | 是否主键 |
| `nullable` | 0/1 | | 允许为空 |
| `defaultValue` | any | | 默认值（整型/JSON对象按 dataType 解析） |
| `component` | string | `Input` | 组件类型（见下方组件列表） |
| `listSort` | number | | 列表排序 |
| `searchSort` | number | | 搜索排序 |
| `createTime` | string | | 创建时间 |
| `updateTime` | string | | 更新时间 |

**dataType 特殊值**：
| 值 | 含义 | defaultValue 处理 |
|----|------|-------------------|
| `12` | 整型 | `Number(defaultValue)` |
| `30` | 对象 | `JSON.parse(defaultValue)` |

### 组件类型（component）

| 组件值 | 说明 | 分类 |
|--------|------|------|
| `Input` | 文本输入框 | 基础 |
| `InputNumber` | 数字输入框 | 基础 |
| `InputPassword` | 密码输入框 | 基础 |
| `Textarea` | 文本域 | 基础 |
| `Select` | 下拉选择 | 基础 |
| `RadioGroup` | 单选组 | 基础 |
| `CheckboxGroup` | 多选组 | 基础 |
| `Switch` | 开关 | 基础 |
| `Divider` | 分割线 | 布局 |
| `ApiDict` | 字典下拉 | API |
| `ApiSelect` | 远程搜索下拉 | API |
| `ApiTreeSelect` | 远程树选择 | API |
| `ApiCascader` | 远程级联选择 | API |
| `ApiRadioGroup` | 远程单选组 | API |
| `ApiCheckboxGroup` | 远程多选组 | API |
| `DatePicker` | 日期选择 | 日期 |
| `RangePicker` | 日期范围 | 日期 |
| `Upload` | 文件上传 | 高级 |
| `IconPicker` | 图标选择 | 高级 |
| `TableLink` | 表格链接 | 高级 |
| `CustomComponent` | 自定义组件 | 扩展 |

### ext 扩展配置（完整清单）

#### 表单显示控制

| ext 字段 | 类型 | 默认值 | 说明 |
|----------|------|--------|------|
| `ext.placeholder` | string | | 占位文本 |
| `ext.help` | string | | 提示语 |
| `ext.span` | number | 24 | 表单栅格占位（1-24，映射为 `md:col-span-{span/2}`） |
| `ext.labelWidth` | string | | 表单标签宽度 |
| `ext.required` | 0/1 | 0 | 必填（1→添加 `rules: 'required'`） |
| `ext.addHide` | 0/1 | 0 | 新增页隐藏 |
| `ext.editHide` | 0/1 | 0 | 编辑页隐藏 |
| `ext.viewHide` | 0/1 | 0 | 详情页隐藏 |
| `ext.addDisabled` | 0/1 | 0 | 新增页禁用 |
| `ext.editDisabled` | 0/1 | 0 | 编辑页禁用 |

#### 搜索控制

| ext 字段 | 类型 | 默认值 | 说明 |
|----------|------|--------|------|
| `ext.search` | 0/1 | 0 | 是否可搜索 |
| `ext.searchType` | string | | 搜索匹配方式：`EQ`（等值）/ `IN`（包含）/ `LIKE`（模糊）/ `BT`（区间） |
| `ext.searchSpan` | number | | 搜索栅格占位 |
| `ext.searchLabelWidth` | string | | 搜索标签宽度 |
| `ext.tableAlias` | string | | 表别名（自定义查询用） |

> ⚠️ searchType 会被用于构造搜索字段名：`m_{searchType}_{fieldCamelName}`，如 `m_LIKE_userName`

#### 表格列控制

| ext 字段 | 类型 | 默认值 | 说明 |
|----------|------|--------|------|
| `ext.listHide` | 0/1 | 0 | 列表隐藏 |
| `ext.minWidth` | number/string | 120 | 表格列最小宽度 |
| `ext.width` | number/string | | 表格列宽度 |

#### 表单联动

| ext 字段 | 类型 | 说明 |
|----------|------|------|
| `ext.controlledFieldName` | string | 被哪个字段控制 |
| `ext.controlledFieldValue` | string | 控制字段为什么值时显示（多个用英文逗号分割） |

#### 存储与外键

| ext 字段 | 类型 | 说明 |
|----------|------|------|
| `ext.storageType` | number | 存储类型，字典 `dev_schema_field_storage_type` |
| `ext.targetTable` | number | 目标表 schemaId（外键关联） |
| `ext.foreignKey` | string | 外键字段名 |
| `ext.expandFields` | string[] | 展开列字段（storageType=2 时使用） |

#### 其他

| ext 字段 | 类型 | 说明 |
|----------|------|------|
| `ext.memorandum` | string | 备忘录 |
| `ext.popupContainerInBody` | boolean | 弹出层挂载到 body |
| `ext.excelColumnHandlerType` | string | Excel 列处理类型，字典 `excel_column_handler` |

### 组件专属 ext 配置（关键约定）

**命名规则**：`{component}_{属性名}`，存储在 `ext` 对象中。

> 例如 `ApiSelect` 组件的 `api` 属性，存储为 `ext.ApiSelect_api`

**常见组件 ext 配置**：

| ext 键 | 说明 |
|--------|------|
| `ext.ApiSelect_api` | ApiSelect 接口地址 |
| `ext.ApiSelect_params` | ApiSelect 请求参数（JSON 字符串） |
| `ext.ApiSelect_labelKey` | 下拉选项 label 对应的 key |
| `ext.ApiSelect_valueKey` | 下拉选项 value 对应的 key |
| `ext.ApiSelect_searchKeys` | 远程搜索的 key |
| `ext.ApiDict_code` | 字典编码 |
| `ext.ApiDict_renderType` | 字典渲染类型（如 `RadioGroup`） |
| `ext.ApiTreeSelect_api` | 树选择接口地址 |
| `ext.ApiCascader_api` | 级联选择接口地址 |
| `ext.TableLink_routePath` | 表格链接路由路径 |
| `ext.CustomComponent_componentName` | 自定义组件名 |
| `ext.CustomComponent_params` | 自定义组件参数（JSON 字符串） |
| `ext.Switch_dataType` | Switch 数据类型（影响 checkedValue/unCheckedValue 类型） |
| `ext.Input_type` | Input 类型（如 `hidden` → 隐藏域处理） |

**转换时的组件属性映射逻辑**（参考 `src/store/schema.ts#toComponentProps`）：

```typescript
// ext 中以 "{component}_" 为前缀的 key 都会被映射为 componentProps
Object.keys(column.ext)
  .filter((item) => item.startsWith(`${column.component}_`))
  .forEach((item) => {
    componentProps[item.replace(`${column.component}_`, '')] = column.ext[item];
  });
```

---

## 四、Schema → vben5 转换映射

所有转换函数位于 `src/store/schema.ts`。

### 4.1 获取完整 Schema（runtime 入口）

```
接口: GET /dev/schema/getByTableName?tableName=xxx
返回: { code: 0, data: { tableName, remark, ext, columns: [SchemaField] } }
Store: useSchemaStore.requestData(tableName) → 缓存 → schemaToFormOptions()
```

**动态表单组件**：`src/components/dynamic-schema-form/dynamic-schema-form.vue`
- `tableName` prop → 自动拉取 schema → `useVbenForm(schemaToFormOptions())`

### 4.2 schemaToFormOptions（表单）

```typescript
schemaToFormOptions(schema) → VbenFormProps
```

**映射规则**：

| Schema 源 | VbenForm 目标 |
|-----------|--------------|
| `schema.ext.layout` | `layout` |
| `schema.ext.labelWidth` | `commonConfig.labelWidth` |
| `column.fieldCamelName` | `schema[].fieldName` |
| `column.remark` | `schema[].label` |
| `column.component` | `schema[].component` |
| `column.ext.{component}_xxx` | `schema[].componentProps.xxx` |
| `column.ext.span` | `schema[].formItemClass` → `md:col-span-{span/2}` |
| `column.ext.required === 1` | `schema[].rules: 'required'` |
| `column.ext.help` | `schema[].help` |
| `column.ext.viewHide` | `schema[].ifDetail() → false` |
| `column.ext.addHide === 1` | 过滤掉，不生成 |
| `column.ext.labelWidth` | `schema[].labelWidth` |

**特殊组件处理**：

- `Divider` → `hideLabel: true`, `renderComponentContent` 显示 `column.remark`
- `CustomComponent` → `component` 替换为 `componentName`，props 解析 `CustomComponent_params` JSON
- `InputNumber` → 追加 `class: 'w-full'`
- `fieldCamelName === 'id'` 或 `Input` 且 `type === 'hidden'` → `dependencies.show: false`

### 4.3 schemaToTableColumns（表格）

```typescript
schemaToTableColumns(schema) → VxeGridProps.columns
```

**映射规则**：

| Schema 源 | VxeGrid 目标 |
|-----------|-------------|
| `column.fieldCamelName` | `columns[].field` |
| `column.remark` | `columns[].title` |
| `column.ext.minWidth` | `columns[].minWidth` |
| `column.ext.width` | `columns[].width` |
| `column.component` | `columns[].cellRender.name` |
| `column.ext.{component}_xxx` | `columns[].cellRender.props` |
| `column.ext.listHide === 1` | 过滤掉 |

### 4.4 schemaToSearchFormOptions（搜索表单）

```typescript
schemaToSearchFormOptions(schema) → VbenFormProps
```

**过滤条件**：只包含 `ext.search` 为 true 且 `ext.searchType` 有值的字段。

**映射规则**：

| Schema 源 | VbenForm 目标 |
|-----------|--------------|
| `m_{searchType}_{fieldCamelName}` | `schema[].fieldName` |
| `column.remark` | `schema[].label` |
| `column.component` | `schema[].component` |
| `column.ext.searchLabelWidth` | `schema[].labelWidth` |
| `schema.ext.searchLabelWidth` | `commonConfig.labelWidth` |
| `searchType === 'IN'` | `componentProps.mode: 'multiple'` |

---

## 五、关键文件索引

| 文件 | 说明 |
|------|------|
| `src/api/dev/schema-group.ts` | 分组 API |
| `src/api/dev/schema.ts` | 数据模型 API |
| `src/api/dev/schema-field.ts` | 字段 API（含 updateSort） |
| `src/store/schema.ts` | Schema Store + 三个转换函数 |
| `src/views/dev/schema/` | 数据模型管理页面 |
| `src/views/dev/schema-field/` | 模型字段管理页面 |
| `src/views/dev/schema-group/` | 分组管理页面 |
| `src/components/dynamic-schema-form/` | 动态表单组件 |
| `src/components/schema-table/` | 动态表格组件 |

---

## 六、配置示例

一个完整的 `ApiSelect` 字段 ext 配置：

```json
{
  "fieldName": "user_id",
  "fieldCamelName": "userId",
  "remark": "用户",
  "component": "ApiSelect",
  "ext": {
    "placeholder": "请选择用户",
    "help": "选择关联的用户",
    "span": 6,
    "required": 1,
    "search": 1,
    "searchType": "EQ",
    "searchSpan": 6,
    "listHide": 0,
    "minWidth": 120,
    "ApiSelect_api": "/sys/user/select",
    "ApiSelect_labelKey": "nickname",
    "ApiSelect_valueKey": "id",
    "ApiSelect_searchKeys": "nickname,username"
  }
}
```

**转换为 vben5-form schema**：

```typescript
{
  fieldName: 'userId',
  label: '用户',
  component: 'ApiSelect',
  rules: 'required',
  help: '选择关联的用户',
  formItemClass: 'md:col-span-3 sm:col-span-1',  // span=6 → 6/2=3
  componentProps: {
    api: '/sys/user/select',
    labelKey: 'nickname',
    valueKey: 'id',
    searchKeys: 'nickname,username',
    placeholder: '请选择用户',
    allowClear: true,
  }
}
```

**转换为 vben5-grid 列**：

```typescript
{
  field: 'userId',
  title: '用户',
  minWidth: 120,
  cellRender: {
    name: 'ApiSelect',
    props: {
      api: '/sys/user/select',
      labelKey: 'nickname',
      valueKey: 'id',
      searchKeys: 'nickname,username',
      placeholder: '请选择用户',
      allowClear: true,
    }
  }
}
```

**转换为搜索表单**：

```typescript
{
  fieldName: 'm_EQ_userId',
  label: '用户',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    labelKey: 'nickname',
    valueKey: 'id',
    searchKeys: 'nickname,username',
    placeholder: '请选择用户',
    allowClear: true,
  }
}
```
