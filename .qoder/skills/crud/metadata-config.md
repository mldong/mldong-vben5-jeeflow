# 元数据配置参考文档

本文档仅供旧生成器、数据模型管理及动态表单使用，包含表单组件和回显组件的配置项说明。普通 CRUD 使用真实接口契约和本地 schemas，不要求填写这些元数据；入口见同目录 `SKILL.md`。

## 📋 目录

- [通用配置](#通用配置)
- [表单组件配置](#表单组件配置)
- [回显组件配置](#回显组件配置)
- [variable 字段格式](#variable-字段格式)
- [配置示例](#配置示例)

---

## 通用配置

### 字段通用属性

| 属性名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| fieldName | string | 字段名（数据库字段） | `student_no` |
| component | string | 组件类型 | `Input`, `Select`, `RadioGroup` |
| remark | string | 字段备注/说明 | `学号` |
| required | boolean/number | 是否必填 | `1` 或 `true` |
| search | boolean/number | 是否可搜索 | `1` 或 `true` |
| listHide | boolean/number | 列表是否隐藏 | `1` 或 `true` |
| addHide | boolean/number | 新增表单是否隐藏 | `1` 或 `true` |
| editHide | boolean/number | 编辑表单是否隐藏 | `1` 或 `true` |
| viewHide | boolean/number | 详情是否隐藏 | `1` 或 `true` |

---

## 表单组件配置

### 1. Input - 单行文本

**组件值**: `Input`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.type | string | 输入类型 | `text`, `number`, `password`, `hidden`, `color` |
| ext.maxlength | number | 最大长度 | `50` |
| ext.prefix | string | 前缀图标 | `SearchOutlined` |
| ext.suffix | string | 后缀图标 | `UserOutlined` |
| ext.addonBefore | string | 前置标签 | `https://` |
| ext.addonAfter | string | 后置标签 | `.com` |

**使用示例**:
```json
{
  "component": "Input",
  "variable": "{\"maxlength\":50,\"placeholder\":\"请输入姓名\"}"
}
```

---

### 2. InputNumber - 数字输入

**组件值**: `InputNumber`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.min | number | 最小值 | `0` |
| ext.max | number | 最大值 | `100` |
| ext.step | number | 步长 | `1` |
| ext.precision | number | 精度（小数位数） | `2` |

**使用示例**:
```json
{
  "component": "InputNumber",
  "variable": "{\"min\":0,\"max\":100,\"step\":1}"
}
```

---

### 3. InputPassword - 密码输入

**组件值**: `InputPassword`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.strength | boolean | 是否显示强度检测 | `true` |
| ext.maxlength | number | 最大长度 | `20` |

**使用示例**:
```json
{
  "component": "InputPassword",
  "variable": "{\"strength\":true,\"maxlength\":20}"
}
```

---

### 4. Textarea - 多行文本

**组件值**: `Textarea`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.rows | number | 默认行数 | `3` |
| ext.maxlength | number | 最大长度 | `200` |
| ext.showCount | boolean | 是否显示字数统计 | `true` |
| ext.autoSize | object | 自适应高度 | `{minRows: 2, maxRows: 6}` |

**使用示例**:
```json
{
  "component": "Textarea",
  "variable": "{\"rows\":3,\"maxlength\":200,\"showCount\":true}"
}
```

---

### 5. Select - 下拉选择

**组件值**: `Select`

**使用场景**：固定选项，不常变化的枚举值

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.dataType | string | 数据类型 | `string`, `number`, `boolean` |
| ext.options | array | 选项列表 | `[{label:'男',value:1}]` |
| ext.mode | string | 模式 | `multiple`, `tags`, `combobox` |
| ext.allowClear | boolean | 是否可清空 | `true` |
| ext.showSearch | boolean | 是否可搜索 | `true` |

**使用示例**：
```json
{
  "component": "Select",
  "variable": "{\"dataType\":\"number\",\"options\":[{\"label\":\"启用\",\"value\":1},{\"label\":\"禁用\",\"value\":0}]}"
}
```

> 💡 **提示**：对于与业务相关的字典数据（如性别、状态等），建议使用 `ApiDict` 组件，而不是 `Select`。

---

### 6. RadioGroup - 单选组

**组件值**: `RadioGroup`

**使用场景**：固定选项，不常变化的枚举值

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.dataType | string | 数据类型 | `string`, `number`, `boolean` |
| ext.options | array | 选项列表 | `[{label:'男',value:1}]` |
| ext.optionType | string | 选项类型 | `default`, `button` |
| ext.buttonStyle | string | 按钮样式 | `outline`, `solid` |

**使用示例**：
```json
{
  "component": "RadioGroup",
  "variable": "{\"dataType\":\"number\",\"options\":[{\"label\":\"是\",\"value\":1},{\"label\":\"否\",\"value\":0}]}"
}
```

> 💡 **提示**：对于与业务相关的字典数据（如性别、状态等），建议使用 `ApiDict` 组件，而不是 `RadioGroup`。

---

### 7. CheckboxGroup - 多选组

**组件值**: `CheckboxGroup`

**使用场景**：固定选项，不常变化的枚举值

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.dataType | string | 数据类型 | `string`, `number`, `boolean` |
| ext.options | array | 选项列表 | `[{label:'足球',value:1}]` |

**使用示例**：
```json
{
  "component": "CheckboxGroup",
  "variable": "{\"dataType\":\"number\",\"options\":[{\"label\":\"选项1\",\"value\":1},{\"label\":\"选项2\",\"value\":2}]}"
}
```

> 💡 **提示**：对于与业务相关的字典数据，建议使用 `ApiCheckboxGroup` 组件。

---

### 8. Switch - 开关

**组件值**: `Switch`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.checkedChildren | string | 打开时内容 | `开` |
| ext.unCheckedChildren | string | 关闭时内容 | `关` |
| ext.checkedValue | any | 打开时的值 | `1` |
| ext.unCheckedValue | any | 关闭时的值 | `0` |

**使用示例**:
```json
{
  "component": "Switch",
  "variable": "{\"checkedChildren\":\"启用\",\"unCheckedChildren\":\"禁用\",\"checkedValue\":1,\"unCheckedValue\":0}"
}
```

---

### 9. DatePicker - 日期选择

**组件值**: `DatePicker`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.mode | string | 日期模式 | `time`, `date`, `month`, `year`, `decade` |
| ext.format | string | 显示格式 | `YYYY-MM-DD` |
| ext.valueFormat | string | 值格式 | `YYYY-MM-DD HH:mm:ss` |
| ext.placeholder | string | 占位符 | `请选择日期` |

**使用示例**:
```json
{
  "component": "DatePicker",
  "variable": "{\"mode\":\"date\",\"format\":\"YYYY-MM-DD\",\"valueFormat\":\"YYYY-MM-DD\"}"
}
```

---

### 10. RangePicker - 日期范围

**组件值**: `RangePicker`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.format | string | 显示格式 | `YYYY-MM-DD` |
| ext.valueFormat | string | 值格式 | `YYYY-MM-DD` |
| ext.showTime | boolean | 是否显示时间 | `true` |

**使用示例**:
```json
{
  "component": "RangePicker",
  "variable": "{\"format\":\"YYYY-MM-DD\",\"valueFormat\":\"YYYY-MM-DD\"}"
}
```

---

### 11. ApiDict - 字典组件

**组件值**: `ApiDict`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.code | string | 字典编码 | `sys_user_sex` |
| ext.dataType | string | 数据类型 | `string`, `number` |
| ext.renderType | string | 渲染类型 | `Select`, `RadioGroup` |
| ext.isBtn | boolean | 是否按钮样式 | `true` |

**使用示例**:
```json
{
  "component": "ApiDict",
  "variable": "{\"code\":\"sys_user_sex\",\"dataType\":\"number\",\"renderType\":\"Select\"}"
}
```

---

### 12. ApiSelect - 远程下拉

**组件值**: `ApiSelect`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.api | string | 接口地址 | `/sys/user/list` |
| ext.resultField | string | 返回字段 | `data.list` |
| ext.labelField | string | 显示字段 | `name` |
| ext.valueField | string | 值字段 | `id` |
| ext.immediate | boolean | 是否立即请求 | `true` |
| ext.numberToString | boolean | 数字转字符串 | `true` |
| ext.params | array | 请求参数 | `[{key:'status',value:1}]` |

**使用示例**:
```json
{
  "component": "ApiSelect",
  "variable": "{\"api\":\"/sys/user/list\",\"labelField\":\"name\",\"valueField\":\"id\",\"immediate\":true}"
}
```

---

### 13. ApiRadioGroup - 远程单选

**组件值**: `ApiRadioGroup`

配置项同 ApiSelect

---

### 14. ApiCheckboxGroup - 远程多选

**组件值**: `ApiCheckboxGroup`

配置项同 ApiSelect

---

### 15. ApiCascader - 级联选择

**组件值**: `ApiCascader`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.api | string | 接口地址 | `/sys/area/list` |
| ext.resultField | string | 返回字段 | `data` |
| ext.labelField | string | 显示字段 | `name` |
| ext.valueField | string | 值字段 | `id` |
| ext.childrenField | string | 子级字段 | `children` |

---

### 16. ApiTreeSelect - 树形选择

**组件值**: `ApiTreeSelect`

配置项同 ApiCascader

---

### 17. Upload - 附件上传

**组件值**: `Upload`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.action | string | 上传接口 | `/sys/upload/file` |
| ext.maxSize | number | 单文件大小(MB) | `10` |
| ext.maxNumber | number | 最大文件数 | `5` |
| ext.multiple | boolean | 是否多选 | `true` |
| ext.listType | string | 列表类型 | `picture`, `picture-card`, `text` |

**使用示例**:
```json
{
  "component": "Upload",
  "variable": "{\"action\":\"/sys/upload/file\",\"maxSize\":10,\"maxNumber\":5,\"multiple\":true,\"listType\":\"picture-card\"}"
}
```

---

### 18. IconPicker - 图标选择

**组件值**: `IconPicker`

无需特殊配置

---

### 19. TableLink - 表格链接

**组件值**: `TableLink`

| 配置项 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| ext.tableName | string | 关联表名 | `biz_class` |
| ext.labelField | string | 显示字段 | `class_name` |
| ext.valueField | string | 值字段 | `id` |

---

## 组件配置说明

> **重要提示**：项目的表单组件和回显组件使用**相同的配置**。在元数据中配置好组件类型和属性后，表单页和详情页会自动使用对应的表单组件和回显组件进行渲染。

### 组件统一性

| 表单组件 | 回显组件 | 配置方式 | 说明 |
|----------|----------|----------|------|
| Input | Default | 相同 | 回显时直接显示文本 |
| Select | Select | 相同 | 回显时自动匹配options显示label |
| RadioGroup | RadioGroup | 相同 | 内部复用Select回显组件 |
| CheckboxGroup | Checkbox | 相同 | 多选值用逗号连接显示 |
| Switch | Switch | 相同 | 显示开关状态文本 |
| DatePicker | Default | 相同 | 回显时显示日期文本 |
| RangePicker | RangePicker | 相同 | 显示日期范围 |
| ApiDict | ApiDict | 相同 | 字典值转换显示 |
| ApiSelect | ApiSelect | 相同 | 远程数据标签显示 |
| Upload | Upload | 相同 | 附件列表显示 |
| Avatar | Avatar | 相同 | 头像显示 |
| IconPicker | IconPicker | 相同 | 图标显示 |
| TableLink | TableLink | 相同 | 关联表格链接 |

**核心原理**：
- 元数据中只需要配置一次组件类型和属性
- 表单页使用 `src/components/form/components` 下的组件
- 详情页和列表页使用 `src/components/view/components` 下的组件
- 两者通过相同的 `component` 字段关联，自动匹配

---

## variable 字段格式

`variable` 字段是一个 **JSON 字符串**，存储组件的扩展配置。

### 格式要求

```json
{
  "fieldName": "student_no",
  "component": "Input",
  "variable": "{\"maxlength\":20,\"placeholder\":\"请输入学号\"}"
}
```

### 注意事项

1. `variable` 必须是 **字符串类型**，不是对象
2. 内部使用 `ext.xxx` 格式的配置，但在 variable 中直接使用 `xxx`
3. 布尔值使用 `true/false`，不是 `1/0`
4. 数组和对象需要正确转义

### 完整示例

```json
{
  "id": "2054101266501603330",
  "fieldName": "gender",
  "component": "RadioGroup",
  "remark": "性别",
  "required": true,
  "search": true,
  "variable": "{\"dataType\":\"number\",\"options\":[{\"label\":\"男\",\"value\":1},{\"label\":\"女\",\"value\":2}]}"
}
```

---

## 配置示例

### 完整的学生表字段配置

```json
{
  "tableName": "biz_student",
  "remark": "学生表",
  "columns": [
    {
      "fieldName": "student_no",
      "component": "Input",
      "remark": "学号",
      "required": true,
      "search": true,
      "variable": "{\"maxlength\":20,\"placeholder\":\"请输入学号\"}"
    },
    {
      "fieldName": "name",
      "component": "Input",
      "remark": "姓名",
      "required": true,
      "search": true,
      "variable": "{\"maxlength\":50,\"placeholder\":\"请输入姓名\"}"
    },
    {
      "fieldName": "gender",
      "component": "ApiDict",
      "remark": "性别",
      "required": true,
      "search": true,
      "variable": "{\"code\":\"biz_student_gender\",\"dataType\":\"number\",\"renderType\":\"RadioGroup\"}"
    },
    {
      "fieldName": "birthday",
      "component": "DatePicker",
      "remark": "出生日期",
      "variable": "{\"mode\":\"date\",\"format\":\"YYYY-MM-DD\",\"valueFormat\":\"YYYY-MM-DD\"}"
    },
    {
      "fieldName": "phone",
      "component": "Input",
      "remark": "联系电话",
      "variable": "{\"maxlength\":11,\"placeholder\":\"请输入手机号\"}"
    },
    {
      "fieldName": "address",
      "component": "Textarea",
      "remark": "家庭住址",
      "variable": "{\"rows\":3,\"maxlength\":200,\"showCount\":true}"
    },
    {
      "fieldName": "status",
      "component": "ApiDict",
      "remark": "状态",
      "required": true,
      "search": true,
      "variable": "{\"code\":\"biz_student_status\",\"dataType\":\"number\",\"renderType\":\"Select\"}"
    }
  ]
}
```

---

## 常用场景配置

### 场景1：性别字段（使用字典）

```json
{
  "component": "ApiDict",
  "variable": "{\"code\":\"biz_student_gender\",\"dataType\":\"number\",\"renderType\":\"RadioGroup\"}"
}
```

**说明**：
- `code` 格式：`表名_字段名`
- `renderType`：`RadioGroup`（单选）或 `Select`（下拉）
- 后端会自动从字典表 `biz_student_gender` 中获取选项

### 场景2：状态字段（使用字典）

```json
{
  "component": "ApiDict",
  "variable": "{\"code\":\"biz_student_status\",\"dataType\":\"number\",\"renderType\":\"Select\"}"
}
```

**说明**：
- 使用 `Select` 渲染类型，适合选项较多的情况
- 字典编码：`biz_student_status`

### 场景3：日期字段

```json
{
  "component": "DatePicker",
  "variable": "{\"mode\":\"date\",\"format\":\"YYYY-MM-DD\",\"valueFormat\":\"YYYY-MM-DD\"}"
}
```

### 场景4：系统字典（如是否、启用禁用）

```json
{
  "component": "ApiDict",
  "variable": "{\"code\":\"sys_yes_no\",\"dataType\":\"number\",\"renderType\":\"RadioGroup\"}"
}
```

**说明**：
- 系统级字典使用 `sys_` 前缀
- 常用系统字典：`sys_yes_no`（是否）、`sys_normal_disable`（启用禁用）

### 场景5：远程下拉（关联其他表）

```json
{
  "component": "ApiSelect",
  "variable": "{\"api\":\"/sys/class/list\",\"labelField\":\"className\",\"valueField\":\"id\",\"immediate\":true}"
}
```

---

## 开发建议

1. **优先使用字典组件**：对于有固定选项的字段，建议使用 `ApiDict`，便于后期维护
2. **合理设置必填项**：只有真正必填的字段才设置 `required: true`
3. **搜索字段控制**：只对常用搜索字段设置 `search: true`，一般不超过4个
4. **隐藏系统字段**：id、create_time、create_user 等系统字段应设置相应的隐藏属性
5. **表单布局**：使用 `col-span-6` 实现两列布局，`col-span-12` 实现单列布局

### 搜索表单特殊说明

> ⚠️ **重要**：搜索表单有自己的布局方式，**不要**在搜索表单字段中配置以下属性：

- ❌ 不要配置 `formItemClass` - 搜索表单父容器有自己的布局
- ❌ 不要配置 `rules` - 搜索表单不需要表单验证
- ❌ 不要配置 `defaultValue` - 搜索表单通常不需要默认值

**搜索表单只需要配置**：
- ✅ `component` - 组件类型
- ✅ `fieldName` - 字段名（如 `m_LIKE_studentNo`）
- ✅ `label` - 标签文本
- ✅ `componentProps` - 组件属性（placeholder、allowClear 等）

**搜索字段命名规范**：

| 前缀 | 说明 | 示例 | 适用场景 |
|------|------|------|----------|
| `m_LIKE_` | 模糊搜索 | `m_LIKE_name` | 文本字段 |
| `m_EQ_` | 精确匹配 | `m_EQ_id` | 唯一值 |
| `m_IN_` | 包含匹配（多选） | `m_IN_status` | **枚举字段（推荐）** |
| `m_BETWEEN_` | 范围搜索 | `m_BETWEEN_createTime` | 日期、数字 |

**枚举字段搜索最佳实践**：

```typescript
{
  component: 'Select',
  fieldName: 'm_IN_status',  // 使用 m_IN_ 支持多选
  label: '状态',
  componentProps: {
    placeholder: '请选择状态',
    allowClear: true,
    mode: 'multiple',  // 开启多选模式
    options: [
      { label: '在读', value: 1 },
      { label: '毕业', value: 2 },
      { label: '休学', value: 3 },
      { label: '退学', value: 4 },
    ],
  },
}
```

**为什么使用 `m_IN_` 而不是 `m_EQ_`**：
- `m_EQ_`：只能选择一个值
- `m_IN_`：可以选择多个值，更灵活
- 用户体验更好：可以同时搜索“在读”和“毕业”的学生

---

> 💡 **提示**: 本配置基于项目的实际组件实现，具体配置项可参考 `src/views/dev/schema-field/data/` 目录下的组件配置文件。
