---
trigger: model_decision
description: 数据模型(dev/schema)三层数据结构定义，包括SchemaGroup/Schema/SchemaField完整字段、ext扩展配置规范、到vben5-form/grid的转换映射规则
---

# 数据模型数据结构规范

> 定义 `/dev/schema` 相关模块的数据结构，是数据模型配置转 vben5 form/grid 的核心契约。
>
> 仅用于数据模型管理、可视化设计器和运行时动态页面；普通 CRUD 直接编写本地 schemas，按 `.qoder/skills/crud/SKILL.md` 读取接口契约与源码范例，不要求先维护这里的元数据。

## 🏗️ 三层架构

```
SchemaGroup (分组)
  └── Schema (数据模型/表)
        └── SchemaField (模型字段)
```

---

## 一、SchemaGroup（数据模型分组）

**API 文件**: `src/api/dev/schema-group.ts` **接口前缀**: `/dev/schemaGroup`

### 字段定义

| 字段         | 类型   | 必填 | 说明                 |
| ------------ | ------ | ---- | -------------------- |
| `id`         | number | -    | 主键                 |
| `name`       | string | ✅   | 分组名称             |
| `code`       | string | ✅   | 唯一编码             |
| `icon`       | string |      | 图标（Iconify 格式） |
| `sort`       | number |      | 排序                 |
| `remark`     | string |      | 备注                 |
| `createTime` | string |      | 创建时间             |
| `updateTime` | string |      | 更新时间             |

### API 函数

```typescript
devSchemaGroupPage(data); // 分页查询
devSchemaGroupSave(data); // 新增
devSchemaGroupUpdate(data); // 修改
devSchemaGroupRemove(data); // 删除
devSchemaGroupDetail(data); // 详情
```

---

## 二、Schema（数据模型/表）

**API 文件**: `src/api/dev/schema.ts` **接口前缀**: `/dev/schema` **页面路径**: `src/views/dev/schema/` **Store**: `src/store/schema.ts`（运行时缓存与转换）

### 基础字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | number | - | 主键 |
| `schemaGroupId` | number |  | 所属分组 ID |
| `tableName` | string | ✅ | 表名称（蛇形，用于后端 /dev/schema/getByTableName 查询） |
| `remark` | string | ✅ | 表注释 |
| `tableType` | string |  | 表类型，字典 `dev_schema_table_type` |
| `formType` | string |  | 表单类型，字典 `dev_schema_form_type` |
| `isTree` | 0/1 |  | 是否树 |
| `sort` | number |  | 排序 |
| `icon` | string |  | 图标（Iconify 格式） |
| `otherRemark` | string |  | 额外说明 |
| `createTime` | string |  | 创建时间 |
| `updateTime` | string |  | 更新时间 |

### ext 扩展配置

| ext 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ext.dialogWidth` | string |  | 弹窗/抽屉宽度，如 `500px`、`50%` |
| `ext.layout` | string | `horizontal` | 表单布局：`horizontal` / `vertical` / `inline` |
| `ext.searchLayout` | string |  | 搜索表单布局 |
| `ext.labelWidth` | number |  | 表单标签宽度 |
| `ext.labelAlign` | string |  | 标签对齐：`left` / `right` |
| `ext.searchLabelWidth` | number |  | 搜索标签宽度 |
| `ext.searchLabelAlign` | string |  | 搜索标签对齐 |
| `ext.title` | string |  | 菜单标题 |
| `ext.async` | boolean | `true` | 异步元数据（true=接口获取，false=本地代码） |
| `ext.hideMenu` | boolean | `false` | 隐藏菜单 |
| `ext.ignoreSync` | boolean | `true` | 忽略同步 |
| `ext.isCreateRoute` | boolean | `true` | 是否生成路由 |
| `ext.defaultAuthTypeList` | string[] | 见下 | 默认功能权限 |
| `ext.customAuthTypeList` | object[] |  | 自定义权限 |
| `ext.customApiList` | object[] |  | 自定义接口 |
| `ext.actions` | object[] |  | 操作按钮配置 |

**defaultAuthTypeList 可选值**：

```
list, save, remove, update, detail, export, advSearch, importTo, downloadImportTemplate
```

### 特殊 API

```typescript
devSchemaGetByTableName(data); // 根据 tableName 获取完整 schema（含 columns），GET 请求
devSchemaImportTable(data); // 导入数据库表
devSchemaDbTable(data); // 获取数据库表树
updateListKeys(data); // 修改列表字段排序
updateSearchFormKeys(data); // 修改搜索表单字段排序
```

> ⚠️ `devSchemaGetByTableName` 返回的 data 中包含 `columns` 数组（即该表的所有 SchemaField），这是运行时动态表单的核心数据源

---

## 三、SchemaField（模型字段）— 核心

**API 文件**: `src/api/dev/schema-field.ts` **接口前缀**: `/dev/schemaField` **页面路径**: `src/views/dev/schema-field/`

### 基础字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | number | - | 主键 |
| `schemaId` | number | ✅ | 所属数据模型 ID |
| `fieldName` | string | ✅ | 字段名称（蛇形，如 `user_name`） |
| `fieldCamelName` | string |  | 驼峰字段名（运行时由后端注入，如 `userName`） |
| `remark` | string | ✅ | 字段注释 |
| `fieldSize` | number |  | 字段长度 |
| `dataType` | string |  | 数据类型，字典 `dev_schema_field_data_type` |
| `isPrimary` | 0/1 |  | 是否主键 |
| `nullable` | 0/1 |  | 允许为空 |
| `defaultValue` | any |  | 默认值（整型/JSON对象按 dataType 解析） |
| `component` | string | `Input` | 组件类型（见下方组件列表） |
| `listSort` | number |  | 列表排序 |
| `searchSort` | number |  | 搜索排序 |
| `createTime` | string |  | 创建时间 |
| `updateTime` | string |  | 更新时间 |

**dataType 特殊值**：| 值 | 含义 | defaultValue 处理 | |----|------|-------------------| | `12` | 整型 | `Number(defaultValue)` | | `30` | 对象 | `JSON.parse(defaultValue)` |

### 组件类型（component）

> 每个组件的 data 文件（`src/views/dev/schema-field/data/{nnn}.{Name}.ts`）新增 `type` 字段，用于区分组件适用场景。`index.ts` 自动导出两份列表：
>
> - `componentData`：全部组件（schema-field 管理页使用）
> - `formComponentData`：仅 `type: 'form'` 的组件（form-designer 使用，过滤掉回显组件）

| 组件值             | 说明             | type    | 分类 |
| ------------------ | ---------------- | ------- | ---- |
| `Input`            | 文本输入框       | form    | 基础 |
| `InputNumber`      | 数字输入框       | form    | 基础 |
| `InputPassword`    | 密码输入框       | form    | 基础 |
| `Textarea`         | 文本域           | form    | 基础 |
| `Select`           | 下拉选择         | form    | 基础 |
| `RadioGroup`       | 单选组           | form    | 基础 |
| `CheckboxGroup`    | 多选组           | form    | 基础 |
| `Switch`           | 开关             | form    | 基础 |
| `Divider`          | 分割线           | form    | 布局 |
| `ApiDict`          | 字典下拉         | form    | API  |
| `ApiSelect`        | 远程搜索下拉     | form    | API  |
| `ApiTreeSelect`    | 远程树选择       | form    | API  |
| `ApiCascader`      | 远程级联选择     | form    | API  |
| `ApiRadioGroup`    | 远程单选组       | form    | API  |
| `ApiCheckboxGroup` | 远程多选组       | form    | API  |
| `DatePicker`       | 日期选择         | form    | 日期 |
| `RangePicker`      | 日期范围         | form    | 日期 |
| `Upload`           | 文件上传         | form    | 高级 |
| `IconPicker`       | 图标选择         | form    | 高级 |
| `TableLink`        | 表格链接（回显） | display | 高级 |
| `CustomComponent`  | 自定义组件       | form    | 扩展 |

### ext 扩展配置（完整清单）

#### 表单显示控制

| ext 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ext.placeholder` | string |  | 占位文本 |
| `ext.help` | string |  | 提示语 |
| `ext.span` | number | 24 | 表单栅格占位（1-24，映射为 `md:col-span-{span/2}`） |
| `ext.labelWidth` | string |  | 表单标签宽度 |
| `ext.required` | 0/1 | 0 | 必填（1→添加 `rules: 'required'`） |
| `ext.addHide` | 0/1 | 0 | 新增页隐藏 |
| `ext.editHide` | 0/1 | 0 | 编辑页隐藏 |
| `ext.viewHide` | 0/1 | 0 | 详情页隐藏 |
| `ext.addDisabled` | 0/1 | 0 | 新增页禁用 |
| `ext.editDisabled` | 0/1 | 0 | 编辑页禁用 |

#### 搜索控制

| ext 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ext.search` | 0/1 | 0 | 是否可搜索 |
| `ext.searchType` | string |  | 搜索匹配方式：`EQ`（等值）/ `IN`（包含）/ `LIKE`（模糊）/ `BT`（区间） |
| `ext.searchSpan` | number |  | 搜索栅格占位 |
| `ext.searchLabelWidth` | string |  | 搜索标签宽度 |
| `ext.tableAlias` | string |  | 表别名（自定义查询用） |

> ⚠️ searchType 会被用于构造搜索字段名：`m_{searchType}_{fieldCamelName}`，如 `m_LIKE_userName`

#### 表格列控制

| ext 字段       | 类型          | 默认值 | 说明           |
| -------------- | ------------- | ------ | -------------- |
| `ext.listHide` | 0/1           | 0      | 列表隐藏       |
| `ext.minWidth` | number/string | 120    | 表格列最小宽度 |
| `ext.width`    | number/string |        | 表格列宽度     |

#### 表单联动

| ext 字段 | 类型 | 说明 |
| --- | --- | --- |
| `ext.controlledFieldName` | string | 被哪个字段控制 |
| `ext.controlledFieldValue` | string | 控制字段为什么值时显示（多个用英文逗号分割） |

#### 存储与外键

| ext 字段 | 类型 | 说明 |
| --- | --- | --- |
| `ext.storageType` | number | 存储类型，字典 `dev_schema_field_storage_type` |
| `ext.targetTable` | number | 目标表 schemaId（外键关联） |
| `ext.foreignKey` | string | 外键字段名 |
| `ext.expandFields` | string[] | 展开列字段（storageType=2 时使用） |

#### 其他

| ext 字段 | 类型 | 说明 |
| --- | --- | --- |
| `ext.memorandum` | string | 备忘录 |
| `ext.popupContainerInBody` | boolean | 弹出层挂载到 body |
| `ext.excelColumnHandlerType` | string | Excel 列处理类型，字典 `excel_column_handler` |

### 组件专属 ext 配置（关键约定）

**命名规则**：`{component}_{属性名}`，存储在 `ext` 对象中。

> 例如 `ApiSelect` 组件的 `api` 属性，存储为 `ext.ApiSelect_api`

#### 基础输入组件

| ext 键 | 说明 |
| --- | --- |
| `Input_type` | 输入框类型：`'text'`, `'number'`, `'password'`, `'hidden'`, `'color'` |
| `Input_maxlength` | 最大长度 |
| `Input_prefix` | 前缀图标（Iconify 格式） |
| `Input_suffix` | 后缀图标 |
| `Input_addonBefore` | 前置标签 |
| `Input_addonAfter` | 后置标签 |
| `InputPassword_visibilityToggle` | 显示切换按钮 |
| `Textarea_showCount` | 展示字数 |
| `Textarea_autoSize` | 高度自适应 |
| `InputNumber_max` | 最大值 |
| `InputNumber_min` | 最小值 |
| `InputNumber_step` | 步数 |
| `InputNumber_precision` | 数值精度 |
| `Select_options` | 静态选项 `[{label, value}]` |
| `RadioGroup_dataType` | 数据类型：`'string'`, `'number'`, `'boolean'` |
| `RadioGroup_options` | 静态选项 |
| `CheckboxGroup_dataType` | 数据类型 |
| `CheckboxGroup_options` | 静态选项 |
| `RadioClassGroup_options` | 静态选项 |
| `RadioClassGroup_groupColumns` | 分组列数 |
| `RadioClassGroup_groupKey` | 分组字段 |
| `RadioClassGroup_sortKey` | 排序字段 |
| `RadioClassGroup_ungroupedName` | 未分组名称 |
| `CheckboxClassGroup_options` | 静态选项 |
| `CheckboxClassGroup_groupColumns` | 分组列数 |
| `CheckboxClassGroup_groupKey` | 分组字段 |
| `CheckboxClassGroup_sortKey` | 排序字段 |
| `CheckboxClassGroup_ungroupedName` | 未分组名称 |

#### API 远程组件

| ext 键 | 说明 |
| --- | --- |
| `ApiDict_code` | 字典编码（如 `yes_no`, `sys_menu_type`） |
| `ApiDict_dataType` | 数据类型：`'string'`, `'number'` |
| `ApiDict_renderType` | 渲染类型：`'Select'`, `'RadioGroup'` |
| `ApiDict_isBtn` | 是否按钮样式（RadioGroup 时生效） |
| `ApiSelect_api` | 接口地址 |
| `ApiSelect_params` | 请求参数（JSON 字符串） |
| `ApiSelect_labelKey` | 下拉选项 label 对应的 key |
| `ApiSelect_valueKey` | 下拉选项 value 对应的 key |
| `ApiSelect_searchKeys` | 远程搜索的 key |
| `ApiSelect_mode` | 选择模式：`'multiple'`, `'tags'`, `'combobox'` |
| `ApiSelect_immediate` | 立即请求 |
| `ApiSelect_numberToString` | 数值转字符串 |
| `ApiSelect_cache` | 启用缓存 |
| `ApiTreeSelect_api` | 树选择接口地址 |
| `ApiTreeSelect_viewLabelKey` | 回显字段 |
| `ApiTreeSelect_immediate` | 立即请求 |
| `ApiTreeSelect_params` | 请求参数 |
| `ApiRadioGroup_api` | 接口地址 |
| `ApiRadioGroup_resultField` | 返回字段 |
| `ApiRadioGroup_labelField` | 选项 label |
| `ApiRadioGroup_valueField` | 选项 value |
| `ApiRadioGroup_immediate` | 立即请求 |
| `ApiRadioGroup_numberToString` | 数值转字符串 |
| `ApiRadioGroup_params` | 请求参数 |
| `ApiCheckboxGroup_api` | 接口地址 |
| `ApiCheckboxGroup_resultField` | 返回字段 |
| `ApiCheckboxGroup_labelField` | 选项 label |
| `ApiCheckboxGroup_valueField` | 选项 value |
| `ApiCheckboxGroup_immediate` | 立即请求 |
| `ApiCheckboxGroup_numberToString` | 数值转字符串 |
| `ApiCheckboxGroup_params` | 请求参数 |
| `ApiRadioClassGroup_api` | 接口地址 |
| `ApiRadioClassGroup_resultField` | 返回字段 |
| `ApiRadioClassGroup_labelField` | 选项 label |
| `ApiRadioClassGroup_valueField` | 选项 value |
| `ApiRadioClassGroup_immediate` | 立即请求 |
| `ApiRadioClassGroup_numberToString` | 数值转字符串 |
| `ApiRadioClassGroup_params` | 请求参数 |
| `ApiCheckboxClassGroup_api` | 接口地址 |
| `ApiCheckboxClassGroup_resultField` | 返回字段 |
| `ApiCheckboxClassGroup_labelField` | 选项 label |
| `ApiCheckboxClassGroup_valueField` | 选项 value |
| `ApiCheckboxClassGroup_mode` | 选择模式 |
| `ApiCheckboxClassGroup_immediate` | 立即请求 |
| `ApiCascader_api` | 接口地址 |
| `ApiCascader_resultField` | 返回字段 |
| `ApiCascader_labelField` | 选项 label |
| `ApiCascader_valueField` | 选项 value |
| `ApiCascader_asyncFetchParamKey` | 异步请求参数 |
| `ApiCascader_immediate` | 立即请求 |
| `ApiCascader_isLoadData` | 动态加载 |
| `ApiCascader_numberToString` | 数值转字符串 |
| `ApiCascader_showSearch` | 是否可搜索 |
| `ApiCascader_params` | 请求参数 |
| `ApiSelectTable_api` | 数据接口（分页接口） |
| `ApiSelectTable_modalType` | 弹窗类型：`'modal'`, `'drawer'` |
| `ApiSelectTable_width` | 弹窗宽度 |
| `ApiSelectTable_columns` | 表格列定义 `[{label, value}]` |
| `ApiSelectTable_searchKeys` | 搜索字段配置 |
| `ApiSelectTable_labelField` | 显示字段 |
| `ApiSelectTable_valueField` | 值字段 |
| `ApiSelectTable_multiple` | 多选 |

#### 日期时间组件

| ext 键 | 说明 |
| --- | --- |
| `DatePicker_mode` | 面板状态：`'date'`, `'month'`, `'year'`, `'time'`, `'decade'` |
| `DatePicker_format` | 显示格式（如 `'YYYY-MM-DD'`） |
| `DatePicker_valueFormat` | 值格式 |
| `RangePicker_format` | 显示格式 |
| `RangePicker_valueFormat` | 值格式 |

#### 高级组件

| ext 键 | 说明 |
| --- | --- |
| `Upload_action` | 上传接口地址 |
| `Upload_maxSize` | 单文件大小(MB) |
| `Upload_maxNumber` | 最大文件数 |
| `Upload_multiple` | 是否多选 |
| `Upload_listType` | 列表类型：`'text'`, `'picture'`, `'picture-card'` |
| `Switch_dataType` | 数据类型：`'boolean'`, `'number'`, `'string'` |
| `Switch_checkedValue` | 选中值 |
| `Switch_unCheckedValue` | 未选中值 |
| `IconPicker_copy` | 允许复制 |
| `Divider_dashed` | 是否虚线 |
| `Divider_plain` | 普通正文样式 |
| `Divider_orientation` | 标题位置：`'center'`, `'left'`, `'right'` |
| `Divider_type` | 类型：`'horizontal'`, `'vertical'` |
| `EditTable_columns` | 表格列定义（JSON 字符串） |
| `EditTable_minRows` | 最少行数 |
| `EditTable_maxRows` | 最多行数 |
| `EditTable_showIndex` | 显示行号 |
| `EditTable_addText` | 添加按钮文案 |
| `AiEditor_height` | 编辑器高度 |
| `AiEditor_width` | 编辑器宽度 |
| `TableLink_routeName` | 路由名称 |
| `TableLink_routePath` | 路由地址 |
| `TableLink_label` | 显示文本 |
| `TableLink_queryParams` | 额外参数 |
| `CustomComponent_componentName` | 自定义组件名 |
| `CustomComponent_params` | 自定义组件参数（JSON 字符串） |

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

> **公共映射逻辑**：`buildFormFieldSchema(item)` 是 `schemaToFormOptions` 和 `schemaToFormOptionsAll` 的单一真值源。新增映射规则只需改一处。

```typescript
schemaToFormOptions(schema) → VbenFormProps
```

**映射规则**：

| Schema 源 | VbenForm 目标 |
| --- | --- |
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

**特殊组件处理**：

- `Divider` → `hideLabel: true`, `renderComponentContent` 显示 `column.remark`
- `CustomComponent` → `component` 替换为 `componentName`，props 解析 `CustomComponent_params` JSON
- `InputNumber` → 追加 `class: 'w-full'`
- `fieldCamelName === 'id'` 或 `Input` 且 `type === 'hidden'` → `dependencies.show: false`

**schemaToFormOptionsAll**：

- 与 `schemaToFormOptions` 完全相同的映射逻辑，但**移除 `addHide` 过滤**
- 专供 form-designer 使用，保证 columns[] 索引与预览 DOM 位置一一对应
- 避免因过滤导致的索引错乱（currentIndex / Sortable / 删除操作依赖索引对齐）

### 4.3 schemaToTableColumns（表格列）

```typescript
schemaToTableColumns(schema) → VxeGridProps.columns
```

**映射规则**：

| Schema 源                    | VxeGrid 目标                 |
| ---------------------------- | ---------------------------- |
| `column.fieldCamelName`      | `columns[].field`            |
| `column.remark`              | `columns[].title`            |
| `column.ext.minWidth`        | `columns[].minWidth`         |
| `column.ext.width`           | `columns[].width`            |
| `column.component`           | `columns[].cellRender.name`  |
| `column.ext.{component}_xxx` | `columns[].cellRender.props` |
| `column.ext.listHide === 1`  | 过滤掉                       |

### 4.4 schemaToSearchFormOptions（搜索表单）

```typescript
schemaToSearchFormOptions(schema) → VbenFormProps
```

**过滤条件**：只包含 `ext.search` 为 true 且 `ext.searchType` 有值的字段。

**映射规则**：

| Schema 源                         | VbenForm 目标                     |
| --------------------------------- | --------------------------------- |
| `m_{searchType}_{fieldCamelName}` | `schema[].fieldName`              |
| `column.remark`                   | `schema[].label`                  |
| `column.component`                | `schema[].component`              |
| `column.ext.searchLabelWidth`     | `schema[].labelWidth`             |
| `schema.ext.searchLabelWidth`     | `commonConfig.labelWidth`         |
| `searchType === 'IN'`             | `componentProps.mode: 'multiple'` |

---

## 五、关键文件索引

| 文件 | 说明 |
| --- | --- |
| `src/api/dev/schema-group.ts` | 分组 API |
| `src/api/dev/schema.ts` | 数据模型 API |
| `src/api/dev/schema-field.ts` | 字段 API（含 updateSort） |
| `src/store/schema.ts` | Schema Store + 四个转换函数（`schemaToFormOptions`、`schemaToFormOptionsAll`、`schemaToTableColumns`、`schemaToSearchFormOptions`） |
| `src/views/dev/schema/` | 数据模型管理页面 |
| `src/views/dev/schema-field/` | 模型字段管理页面 |
| `src/views/dev/schema-field/data/` | 组件 data 定义（含 `type` 字段），index.ts 导出 `componentData` + `formComponentData` |
| `src/views/dev/schema-group/` | 分组管理页面 |
| `src/components/dynamic-schema-form/` | 动态表单组件 |
| `src/components/schema-table/` | 动态表格组件 |
| `src/components/form-designer/` | 可视化设计器（引用 `formComponentData` + `schemaToFormOptionsAll`） |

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

---

## 七、form-designer 可视化设计器

**组件路径**: `src/components/form-designer/` **入口**: `src/views/dev/schema/schema-designer.vue`（全屏 Modal，加载 `devSchemaDetail` + 保存 `updateDesigner`）

### 概述

form-designer 是 Schema 数据的**可视化拖拽编辑器**，与 schema-field 管理页面的表单编辑器是**两套并行 UI，操作同一份 Schema 数据**。

架构：

```
Schema 数据 (record → columns[])
    │
    ├── schema-field 表单编辑器 (schemas/index.ts)
    │   完整配置：所有 ext 属性
    │
    └── form-designer 可视化设计器 (form-designer.vue)
        左侧：组件面板（formComponentData，自动同步 ✅，已过滤 display 组件）
        中间：实时表单预览（schemaToFormOptionsAll ✅，不过滤 addHide，索引对齐）
        右侧：
        ├── FormProps Tab → Schema 级 ext 配置
        ├── ControlProps Tab → 当前选中字段基础属性 + ext 配置
        └── ComponentProps Tab → 组件专属 ext 配置（自动同步 ✅）
```

### 三个 Tab 映射表

#### FormProps Tab（form-props.vue）

负责 Schema 级 `ext` 配置：

| ext 字段               | 组件          | 状态      |
| ---------------------- | ------------- | --------- |
| `ext.layout`           | ApiRadioGroup | ✅ 已覆盖 |
| `ext.searchLayout`     | ApiRadioGroup | ✅ 已覆盖 |
| `ext.labelWidth`       | InputNumber   | ✅ 已覆盖 |
| `ext.labelAlign`       | ApiRadioGroup | ✅ 已覆盖 |
| `ext.searchLabelWidth` | InputNumber   | ✅ 已覆盖 |
| `ext.searchLabelAlign` | ApiRadioGroup | ✅ 已覆盖 |
| `ext.dialogWidth`      | Input         | ✅ 已覆盖 |
| `ext.title`            | Input         | ✅ 已覆盖 |
| `ext.async`            | ApiRadioGroup | ✅ 已覆盖 |
| `ext.hideMenu`         | ApiRadioGroup | ✅ 已覆盖 |
| `ext.ignoreSync`       | ApiRadioGroup | ✅ 已覆盖 |
| `ext.isCreateRoute`    | ApiRadioGroup | ✅ 已覆盖 |

#### ControlProps Tab（control-props.vue）

负责当前选中字段的**基础属性 + ext 配置**。

> **布局**：26 个字段按 4 组折叠面板（Collapse）组织——基础信息（8）/ 表单行为（10）/ 搜索（3）/ 布局与高级（6），默认展开基础信息。

| 字段                       | 组件            | 状态      |
| -------------------------- | --------------- | --------- |
| `component`                | Select          | ✅ 已覆盖 |
| `fieldName`                | Input           | ✅ 已覆盖 |
| `remark`                   | Input           | ✅ 已覆盖 |
| `fieldSize`                | InputNumber     | ✅ 已覆盖 |
| `dataType`                 | ApiDict         | ✅ 已覆盖 |
| `isPrimary`                | ApiDict(yes_no) | ✅ 已覆盖 |
| `nullable`                 | ApiDict(yes_no) | ✅ 已覆盖 |
| `defaultValue`             | Textarea        | ✅ 已覆盖 |
| `ext.required`             | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.help`                 | Textarea        | ✅ 已覆盖 |
| `ext.placeholder`          | Input           | ✅ 已覆盖 |
| `ext.span`                 | ApiRadioGroup   | ✅ 已覆盖 |
| `ext.addHide`              | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.editHide`             | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.viewHide`             | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.listHide`             | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.addDisabled`          | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.editDisabled`         | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.search`               | ApiDict(yes_no) | ✅ 已覆盖 |
| `ext.searchType`           | Select          | ✅ 已覆盖 |
| `ext.searchSpan`           | InputNumber     | ✅ 已覆盖 |
| `ext.minWidth`             | Input           | ✅ 已覆盖 |
| `ext.width`                | Input           | ✅ 已覆盖 |
| `ext.labelWidth`           | Input           | ✅ 已覆盖 |
| `ext.searchLabelWidth`     | Input           | ✅ 已覆盖 |
| `ext.controlledFieldName`  | Input           | ✅ 已覆盖 |
| `ext.controlledFieldValue` | Input           | ✅ 已覆盖 |

#### ComponentProps Tab（component-props.vue）

动态从 `componentData[].props` 构建表单，**自动与 schema-field/data 同步**，无需手动维护 ✅。

### 新增字段（handleAdd）

handleAdd 已与 schema-field 表单 defaults 对齐，预设 ext 默认值：

```typescript
{
  fieldName: `${item.value}_${columns.length}`,
  remark: `${item.label}_${columns.length}`,
  component: item.value,
  schemaId: record.id,
  ext: {
    addHide: 0, editHide: 0, viewHide: 0, listHide: 0,
    addDisabled: 0, editDisabled: 0,
    required: 0, search: 0,
    span: 12,
  },
}
```

### 同步治理规则

当 schema-field 的 ext 配置新增或变更时，必须同步检查 form-designer：

| ext 归属 | 同步目标 | 操作 |
| --- | --- | --- |
| 组件专属 `{组件}_{属性}` | ComponentProps Tab | ✅ 自动同步 |
| Schema 级全局属性（布局/路由/行为） | FormProps Tab | ⚠️ 手动追加到 form-props.vue |
| 字段级渲染属性（显示/隐藏/禁用/必填等） | ControlProps Tab | ⚠️ 手动追加到 control-props.vue |
| 字段级基础属性（fieldSize/dataType 等） | ControlProps Tab | ⚠️ 手动追加到 control-props.vue |

> 详细同步操作流程见技能 `sync-form-designer`。

### 相关文件索引

| 文件 | 说明 |
| --- | --- |
| `src/components/form-designer/form-designer.vue` | 设计器主组件（三栏布局 + 拖拽） |
| `src/components/form-designer/components/form-props.vue` | FormProps Tab |
| `src/components/form-designer/components/control-props.vue` | ControlProps Tab |
| `src/components/form-designer/components/component-props.vue` | ComponentProps Tab |
| `src/components/form-designer/components/preview-form.vue` | 预览抽屉 |
| `src/views/dev/schema/schema-designer.vue` | 入口（全屏 Modal + load/save） |
| `src/views/dev/schema/index.vue` | Schema 列表页（调用入口） |
