---
name: vben5-form
description: Vben5表单组件使用指南，包括useVbenForm创建表单、表单布局配置、表单验证规则、字段依赖控制等。当需要使用表单、配置表单布局、设置字段验证或实现表单联动时使用此技能。
---

# Vben5 表单使用技能

本文档提供 Vben5 框架表单组件的完整使用指南，包括表单配置、API 使用、布局控制等。

## 📋 目录

- [基础用法](#基础用法)
- [表单配置](#表单配置)
- [表单布局](#表单布局)
- [表单验证](#表单验证)
- [依赖控制](#依赖控制)
- [表单 API](#表单-api)
- [Schema 动态更新](#schema-动态更新) ⚠️
- [常用场景](#常用场景)
- [注意事项](#注意事项)

---

## 基础用法

### 使用 useVbenForm 钩子

```typescript
import { useVbenForm } from '#/adapter/form';

const [Form, formApi] = useVbenForm({
  // 表单配置
  schema: [],
  showDefaultActions: true,
});
```

**返回值**：

- `Form`：表单组件，可在模板中使用
- `formApi`：表单 API，用于程序化控制表单

### 在模板中使用

```vue
<template>
  <Form />
</template>

<script setup lang="ts">
import { useVbenForm } from '#/adapter/form';

const [Form, formApi] = useVbenForm({
  schema: [
    {
      fieldName: 'name',
      label: '姓名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入姓名',
      },
    },
  ],
});
</script>
```

---

## 表单配置

### VbenFormProps 核心属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| schema | FormSchema[] | [] | 表单字段配置数组 |
| layout | string | 'horizontal' | 表单布局：horizontal/vertical/inline |
| wrapperClass | string | 'grid-cols-1' | 表单栅格布局 |
| showDefaultActions | boolean | true | 是否显示默认操作按钮 |
| collapsed | boolean | false | 是否折叠 |
| showCollapseButton | boolean | false | 是否显示展开/折叠按钮 |
| collapsedRows | number | 1 | 折叠时保持的行数 |
| compact | boolean | false | 紧凑模式 |
| commonConfig | FormCommonConfig | {} | 表单项通用配置 |
| handleReset | Function | - | 重置回调 |
| handleSubmit | Function | - | 提交回调 |
| handleValuesChange | `(values, fieldsChanged) => void` | - | 值变化回调（第二个参数为变化的字段名数组） |

#### handleValuesChange 详解

当表单字段值发生变化时触发，回调签名：

```typescript
handleValuesChange: (values: Record<string, any>, fieldsChanged: string[]) => void
```

- `values`：表单当前全部值，其中嵌套字段（如 `ext.required`）会被解析为 `values.ext = { required: ... }`
- `fieldsChanged`：本次变化的字段名数组，如 `['ext.required', 'remark']`

**注意事项**：
- `setValues()` 初始化时也会触发此回调，如需区分用户操作与程序设值，需用标志位跳过
- 嵌套字段取值应从嵌套对象中取，如 `values.ext.required`（而非 `values['ext.required']`）

```typescript
// ✅ 正确：嵌套字段从 values.ext 中取
handleValuesChange: (values, fieldsChanged) => {
  fieldsChanged.forEach((field) => {
    if (field.startsWith('ext.')) {
      const extKey = field.slice(4);
      // values.ext 已是 { required: 1, span: 12, ... } 的嵌套对象
      console.log(values.ext[extKey]);
    }
  });
},

// ❌ 错误：嵌套字段不能从 values['ext.xxx'] 取（找不到）
handleValuesChange: (values, fieldsChanged) => {
  fieldsChanged.forEach((field) => {
    if (field.startsWith('ext.')) {
      console.log(values[field]); // undefined
    }
  });
}
```

### FormSchema 字段配置

每个表单字段通过 `FormSchema` 对象配置：

| 属性           | 类型          | 必填 | 说明                         |
| -------------- | ------------- | ---- | ---------------------------- |
| fieldName      | string        | ✅   | 字段名（表单值的 key）       |
| label          | string        | -    | 字段标签                     |
| component      | string        | ✅   | 组件类型                     |
| componentProps | object        | -    | 组件属性                     |
| rules          | string/object | -    | 验证规则                     |
| defaultValue   | any           | -    | 默认值                       |
| dependencies   | object        | -    | 依赖控制                     |
| formItemClass  | string        | -    | 表单项 class（控制栅格布局） |
| hide           | boolean       | -    | 是否隐藏                     |
| ifDetail       | boolean       | -    | 是否在详情模式显示           |
| description    | string        | -    | 帮助信息                     |
| suffix         | string        | -    | 后缀                         |

### 可用组件类型（⚠️ 重要）

**只能使用已注册的组件**，可用组件列表：

#### 基础输入组件

- `Input` - 文本输入框
- `InputNumber` - 数字输入框
- `InputPassword` - 密码输入框
- `Textarea` - 多行文本框（⚠️ 不是 InputTextArea）
- `AutoComplete` - 自动完成
- `Mentions` - 提及组件

#### 选择组件

- `Select` - 下拉选择
- `Radio` - 单选框
- `RadioGroup` - 单选框组
- `Checkbox` - 复选框
- `CheckboxGroup` - 复选框组
- `Switch` - 开关
- `TreeSelect` - 树选择
- `Cascader` - 级联选择
- `Rate` - 评分

#### 日期时间组件

- `DatePicker` - 日期选择
- `RangePicker` - 日期范围选择
- `TimePicker` - 时间选择

#### 上传组件

- `Upload` - 文件上传

#### 其他组件

- `Divider` - 分割线
- `Space` - 间距
- `IconPicker` - 图标选择器

#### API 组件（动态加载）

- `ApiSelect` - API 下拉选择
- `ApiTreeSelect` - API 树选择
- `ApiCascader` - API 级联选择
- `ApiDict` - 字典选择（**自定义组件**）
- `ApiRadioGroup` - API 单选框组（**自定义组件**）
- `ApiCheckboxGroup` - API 复选框组（**自定义组件**）

#### 分类选择组件（**自定义组件**）

- `ApiRadioClassGroup` - API 分类单选框组
- `ApiCheckboxClassGroup` - API 分类复选框组
- `RadioClassGroup` - 分类单选框组
- `CheckboxClassGroup` - 分类复选框组

#### 编辑器组件（**自定义组件**）

- `AiEditor` - AI 编辑器

#### 特殊组件（**自定义组件**）

- `Avatar` - 头像选择
- `KeyValueEditor` - 键值对编辑器
- `LabelValueEditor` - 标签值编辑器

#### 自定义按钮

- `PrimaryButton` - 主要按钮
- `DefaultButton` - 默认按钮

#### 详情查看组件（View-\*）

详情页使用的组件，通过 `View-` 前缀使用：

- `View-Default` - 默认显示
- `View-Select` - 下拉选择显示
- `View-RadioGroup` - 单选框显示
- `View-Checkbox` - 复选框显示
- `View-Switch` - 开关显示
- `View-Upload` - 上传显示
- `View-AiEditor` - AI 编辑器显示
- `View-ApiDict` - 字典显示
- `View-ApiSelect` - API 下拉显示
- `View-TableLink` - 表格链接显示
- ... 等（对应 form/components 中的组件）

### 组件注册机制

自定义组件通过 `registerComponent` 函数自动注册：

```typescript
// src/components/form/component-map.ts
const modules = import.meta.glob(
  ['./components/**/*.vue', '../../views/**/components/form/*.vue'],
  { eager: true },
);
```

**注册规则**：

1. `src/components/form/components/*.vue` - 表单自定义组件
2. `src/views/**/components/form/*.vue` - 视图级表单组件
3. 文件名自动转为 PascalCase（如 `api-dict.vue` → `ApiDict`）
4. 忽略包含 `-ignore` 的文件

### ❌ 常见组件错误

```typescript
// ❌ 错误：InputTextArea 不存在
component: 'InputTextArea'; // 错误！

// ✅ 正确：使用 Textarea
component: 'Textarea';

// ❌ 错误：使用未注册的组件
component: 'InputTextArea'; // 错误！
component: 'Editor'; // 错误！
component: 'RichText'; // 错误！
```

**提示**：

- 查看 Ant Design 组件列表：`src/adapter/component/index.ts` 中的 `ComponentType` 类型
- 查看自定义组件列表：`src/components/form/components/` 目录
- 查看详情组件列表：`src/components/view/components/` 目录 |

---

## ApiComponent 组件体系

### 架构层次

```
┌─────────────────────────────────────────┐
│  ApiComponent (底层通用组件)              │
│  packages/effects/common-ui/...          │
│  - 通用 API 数据加载                      │
│  - 支持任何组件包装                       │
──────────────┬──────────────────────────┘
               │
    ┌──────────┼──────────┬──────────┐
    │          │          │          │
    ▼          ▼          ▼          ▼
┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐
│ApiSelect│ │ApiTree│ │ApiDict│ │Api...│
│       │  │Select│ │      │ │      │
└──────┘  └──────┘  └──────┘  └──────┘
```

### ApiComponent 核心能力

**位置**：`packages/effects/common-ui/src/components/api-component/api-component.vue`

**核心功能**：

- ✅ **通用包装器**：可以包装任何 Vue 组件（Select、TreeSelect、Checkbox 等）
- ✅ **API 数据加载**：自动调用 API 获取选项数据
- ✅ **字段映射**：支持自定义 labelField、valueField、childrenField
- ✅ **参数传递**：支持 params、beforeFetch、afterFetch
- ✅ **自动选择**：支持 autoSelect（first/last/one/自定义函数）
- ✅ **加载状态**：显示 loading 图标
- ✅ **数据缓存**：支持缓存机制
- ✅ **事件监听**：visibleEvent 触发重新加载

**核心属性**：

| 属性            | 类型            | 默认值    | 说明                       |
| --------------- | --------------- | --------- | -------------------------- |
| component       | Component       | -         | 要包装的组件（必填）       |
| api             | Function        | -         | API 函数                   |
| params          | Object          | {}        | API 参数                   |
| labelField      | string          | 'label'   | 标签字段名                 |
| valueField      | string          | 'value'   | 值字段名                   |
| childrenField   | string          | ''        | 子节点字段名               |
| optionsPropName | string          | 'options' | options 属性名             |
| autoSelect      | string/Function | false     | 自动选择（first/last/one） |
| immediate       | boolean         | true      | 立即加载                   |
| alwaysLoad      | boolean         | false     | 每次都重新加载             |
| resultField     | string          | ''        | 结果字段名                 |
| beforeFetch     | Function        | -         | 请求前回调                 |
| afterFetch      | Function        | -         | 请求后回调                 |
| visibleEvent    | string          | ''        | 触发加载的事件名           |

---

### 自定义 Api\* 组件

所有 Api\* 组件都是基于 ApiComponent 封装的自定义组件，位于 `src/components/form/components/` 目录。

#### 1. ApiSelect - 远程下拉选择

**特点**：

- 基于 ApiComponent + Select
- 支持搜索过滤
- 支持数据缓存
- 支持关键字搜索

**常用属性**：

| 属性          | 类型            | 默认值 | 说明           |
| ------------- | --------------- | ------ | -------------- |
| api           | String/Function | -      | API 接口或函数 |
| params        | Object          | {}     | 请求参数       |
| requestMethod | string          | 'post' | 请求方式       |
| showSearch    | boolean         | false  | 是否显示搜索   |
| searchKeys    | string          | -      | 搜索字段名     |
| keywords      | string          | -      | 搜索关键字     |
| cache         | boolean         | false  | 是否缓存数据   |

**使用示例**：

```typescript
// 基础用法
{
  fieldName: 'position',
  label: '岗位',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/post/select',
    placeholder: '请选择岗位',
  },
}

// 带参数
{
  fieldName: 'position',
  label: '岗位',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/post/select',
    params: { deptId: 1 },
    placeholder: '请选择岗位',
  },
}

// 搜索功能
{
  fieldName: 'user',
  label: '用户',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/user/select',
    showSearch: true,
    searchKeys: 'name',  // 搜索字段
    placeholder: '搜索用户',
  },
}

// 缓存数据
{
  fieldName: 'city',
  label: '城市',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/city/list',
    cache: true,  // 缓存5分钟
    placeholder: '请选择城市',
  },
}
```

#### 2. ApiTreeSelect - 树形选择

**特点**：

- 基于 ApiComponent + TreeSelect
- 支持树形数据结构
- 支持层级选择

**常用属性**：

| 属性          | 类型            | 默认值     | 说明       |
| ------------- | --------------- | ---------- | ---------- |
| api           | String/Function | -          | API 接口   |
| labelField    | string          | 'name'     | 标签字段   |
| valueField    | string          | 'id'       | 值字段     |
| childrenField | string          | 'children' | 子节点字段 |
| requestMethod | string          | 'post'     | 请求方式   |

**使用示例**：

```typescript
{
  fieldName: 'department',
  label: '部门',
  component: 'ApiTreeSelect',
  componentProps: {
    api: '/sys/dept/tree',
    placeholder: '请选择部门',
    allowClear: true,
    // 默认配置：
    // labelField: 'name'
    // valueField: 'id'
    // childrenField: 'children'
  },
}

// 自定义字段名
{
  fieldName: 'category',
  label: '分类',
  component: 'ApiTreeSelect',
  componentProps: {
    api: '/sys/category/tree',
    labelField: 'title',
    valueField: 'code',
    childrenField: 'items',
    placeholder: '请选择分类',
  },
}
```

#### 3. ApiDict - 字典选择

**特点**：

- 基于 ApiSelect + 字典store
- 通过字典编码加载数据
- 支持多种渲染方式

**常用属性**：

| 属性       | 类型    | 默认值   | 说明             |
| ---------- | ------- | -------- | ---------------- |
| code       | string  | -        | 字典编码（必填） |
| renderType | string  | 'Select' | 渲染类型         |
| isBtn      | boolean | false    | 按钮样式         |
| allowClear | boolean | true     | 允许清除         |

**renderType 渲染方式**：

| renderType                  | isBtn | 效果     | 适用场景          |
| --------------------------- | ----- | -------- | ----------------- |
| 'Select'                    | false | 下拉单选 | 单选字典          |
| 'Select' + mode: 'multiple' | false | 下拉多选 | 多选字典          |
| 'RadioGroup'                | true  | 按钮单选 | 少量选项（2-5个） |
| 'CheckboxGroup'             | true  | 按钮多选 | 少量选项可多选    |

**使用示例**：

```typescript
// Select 单选（默认）
{
  fieldName: 'status',
  label: '状态',
  component: 'ApiDict',
  componentProps: {
    code: 'yes_no',
    placeholder: '请选择状态',
  },
}

// RadioGroup 单选（按钮样式）
{
  fieldName: 'gender',
  label: '性别',
  component: 'ApiDict',
  componentProps: {
    code: 'sex',
    isBtn: true,
    renderType: 'RadioGroup',
  },
}

// CheckboxGroup 多选（按钮样式）
{
  fieldName: 'submitType',
  label: '提交类型',
  component: 'ApiDict',
  componentProps: {
    code: 'wf_process_submit_type',
    isBtn: true,
    renderType: 'CheckboxGroup',
  },
}

// Select 多选
{
  fieldName: 'processType',
  label: '流程分类',
  component: 'ApiDict',
  componentProps: {
    code: 'wf_process_type',
    mode: 'multiple',
    placeholder: '请选择流程分类',
  },
}
```

**常用字典 code**：

| 字典 code                   | 说明         | 来源模块 |
| --------------------------- | ------------ | -------- |
| `yes_no`                    | 是否         | 通用     |
| `sex`                       | 性别         | sys 模块 |
| `wf_process_type`           | 流程类型     | wf 模块  |
| `wf_process_instance_state` | 流程状态     | wf 模块  |
| `wf_process_submit_type`    | 提交类型     | wf 模块  |
| `wf_process_define_state`   | 流程定义状态 | wf 模块  |

---

### 字段联动示例

#### ApiSelect + params 联动

```typescript
{
  fieldName: 'department',
  label: '部门',
  component: 'ApiTreeSelect',
  componentProps: {
    api: '/sys/dept/tree',
  },
},
{
  fieldName: 'position',
  label: '岗位',
  component: 'ApiSelect',
  componentProps: {
    api: '/sys/post/select',
    disabled: true,  // 初始禁用
  },
  dependencies: {
    triggerFields: ['department'],
    componentProps(values: any) {
      return {
        api: '/sys/post/select',
        params: values.department ? { deptId: values.department } : {},
        disabled: !values.department,
        placeholder: values.department ? '请选择岗位' : '请先选择部门',
      };
    },
  },
}
```

#### ApiDict 联动

```typescript
{
  fieldName: 'processType',
  label: '流程类型',
  component: 'ApiDict',
  componentProps: {
    code: 'wf_process_type',
    renderType: 'RadioGroup',
    isBtn: true,
  },
},
{
  fieldName: 'internshipPeriod',
  label: '实习期限',
  component: 'Input',
  dependencies: {
    triggerFields: ['processType'],
    show: (values: any) => values.processType === 'intern',
    required: (values: any) => values.processType === 'intern',
  },
}
```

---

### ⚠️ 注意事项

1. **ApiDict 必须设置 code**：

   ```typescript
   // ❌ 错误：缺少 code
   { component: 'ApiDict', componentProps: { placeholder: '...' } }

   // ✅ 正确：设置 code
   { component: 'ApiDict', componentProps: { code: 'sex' } }
   ```

2. **联动时必须返回默认值**：

   ```typescript
   // ❌ 错误：返回空字符串
   code: values.department ? `xxx` : '';

   // ✅ 正确：返回默认值
   code: values.department ? `xxx` : 'default_code';
   ```

3. **ApiSelect 支持两种 api 格式**：

   ```typescript
   // 字符串格式（推荐）
   api: '/sys/post/select';

   // 函数格式
   api: async (params) => {
     return await fetchApi(params);
   };
   ```

4. **TreeSelect 的 fieldNames**：
   ```typescript
   // ApiTreeSelect 自动处理，无需手动设置
   // 底层 ApiComponent 会自动传递 field-names 属性
   ```

---

## 表单布局

### 栅格布局系统

Vben5 表单使用 Tailwind CSS 的 Grid 布局系统：

```typescript
// 12 栅格系统
wrapperClass: 'md:grid-cols-12 sm:grid-cols-1';
```

**断点说明**：

- `sm:` ≥ 640px（小屏）
- `md:` ≥ 768px（中屏）
- `lg:` ≥ 1024px（大屏）
- `xl:` ≥ 1280px（超大屏）

**列数**：1-13

### 表单项布局

通过 `formItemClass` 控制单个表单项占用的列数：

```typescript
{
  fieldName: 'name',
  label: '姓名',
  component: 'Input',
  formItemClass: 'md:col-span-6 sm:col-span-1', // 中屏占6列（两列布局），小屏占1列（单列布局）
}
```

**常用布局配置**：

| formItemClass    | 说明              | 适用场景                    |
| ---------------- | ----------------- | --------------------------- |
| `md:col-span-12` | 占满整行          | Divider、Textarea、说明文字 |
| `md:col-span-6`  | 占一半（2列布局） | 普通字段                    |
| `md:col-span-4`  | 占1/3（3列布局）  | 普通字段                    |
| `md:col-span-3`  | 占1/4（4列布局）  | 短字段                      |

---

### 高级布局技巧

#### 1. 从指定列开始

```typescript
{
  fieldName: 'inputNumber',
  label: '前面空了一列',
  component: 'InputNumber',
  formItemClass: 'col-start-3',  // 从第3列开始
}
```

**效果**：前面空出 2 列，该字段从第 3 列开始显示。

#### 2. 跨越指定列数

```typescript
{
  fieldName: 'textarea',
  label: '占满三列',
  component: 'Textarea',
  formItemClass: 'col-span-3 items-baseline',  // 跨越3列，基线对齐
}
```

**效果**：该字段跨越 3 列宽度。

#### 3. 组合使用

```typescript
{
  fieldName: 'input',
  label: '占满2列',
  component: 'Input',
  formItemClass: 'col-span-2 col-start-2',  // 从第2列开始，跨越2列
}
```

**效果**：前面空1列，该字段占据第2-3列。

#### 4. 隐藏标签

```typescript
{
  fieldName: '_divider',
  component: 'Divider',
  formItemClass: 'col-span-3',
  hideLabel: true,  // 隐藏标签
}
```

#### 5. 渲染组件内容

```typescript
{
  fieldName: '_divider',
  component: 'Divider',
  formItemClass: 'col-span-3',
  hideLabel: true,
  renderComponentContent: () => {
    return {
      default: () => h('div', '分割线'),
    };
  },
}
```

---

## 字段同步与联动

### 字段同步（trigger 函数）

使用 `trigger` 函数实现字段值同步：

```typescript
{
  fieldName: 'field1',
  label: '字段1',
  component: 'Input',
},
{
  fieldName: 'field2',
  label: '字段2',
  component: 'Input',
  componentProps: {
    disabled: true,
  },
  dependencies: {
    trigger(values, form) {
      // 字段1的值同步到字段2
      form.setFieldValue('field2', values.field1);
    },
    triggerFields: ['field1'],
  },
}
```

**效果**：输入字段1时，字段2自动同步相同的值。

### 动态验证规则

```typescript
{
  fieldName: 'field5',
  label: '动态rules',
  component: 'Input',
  dependencies: {
    rules(values) {
      if (values.field1 === '123') {
        return 'required';  // 当field1为'123'时，必填
      }
      return null;  // 其他情况，非必填
    },
    triggerFields: ['field1'],
  },
}
```

### 动态组件配置

```typescript
{
  fieldName: 'field6',
  label: '动态配置',
  component: 'Select',
  dependencies: {
    componentProps(values) {
      if (values.field2 === '123') {
        return {
          options: [
            { label: '选项1', value: '1' },
            { label: '选项2', value: '2' },
            { label: '选项3', value: '3' },
          ],
        };
      }
      return {};  // 返回空对象，不修改配置
    },
    triggerFields: ['field2'],
  },
}
```

---

## 自定义组件集成

### 使用 h 函数创建组件

```typescript
import { h } from 'vue';
import { Input } from 'ant-design-vue';

{
  fieldName: 'field2',
  label: '自定义组件',
  component: h(Input, { placeholder: '请输入Field2' }),
  modelPropName: 'value',  // 非标准 v-model
  rules: 'required',
}
```

### 使用 markRaw 包装自定义组件

```typescript
import { h, markRaw } from 'vue';
import TwoFields from './modules/two-fields.vue';

{
  fieldName: 'field4',
  label: '组合字段',
  component: markRaw(TwoFields),  // 使用 markRaw 包装
  defaultValue: [undefined, ''],
  disabledOnChangeListener: false,  // 禁用变更监听器
  formItemClass: 'col-span-1',
  rules: z.array(z.string().optional()).length(2, '请选择类型并输入手机号码'),
}
```

### 组件插槽

**方式 1：renderComponentContent**

```typescript
{
  fieldName: 'field1',
  label: '自定义组件slot',
  component: 'Input',
  renderComponentContent: () => ({
    prefix: () => 'prefix',
    suffix: () => 'suffix',
  }),
}
```

**方式 2：模板插槽**

```vue
<template>
  <Form>
    <template #field3="slotProps">
      <Input placeholder="请输入" v-bind="slotProps" />
    </template>
  </Form>
</template>
```

### 自定义后缀

```typescript
{
  fieldName: 'amount',
  label: '金额',
  component: 'Input',
  suffix: () => h('span', { class: 'text-red-600' }, '元'),
}
```

---

## 表单 API 高级用法

### 动态增删字段

**删除字段**：

```typescript
function handleDelete() {
  formApi.setState((prev) => {
    return {
      schema: prev.schema?.filter((item) => item.fieldName !== 'field7'),
    };
  });
}
```

**添加字段**：

```typescript
function handleAdd() {
  formApi.setState((prev) => {
    return {
      schema: [
        ...(prev?.schema ?? []),
        {
          component: 'Input',
          fieldName: `field${Date.now()}`,
          label: '新增字段',
        },
      ],
    };
  });
}
```

**修改字段**：

```typescript
function handleUpdate() {
  formApi.setState((prev) => {
    return {
      schema: prev.schema?.map((item) => {
        if (item.fieldName === 'field3') {
          return {
            ...item,
            label: '字段3-修改',
          };
        }
        return item;
      }),
    };
  });
}
```

### 控制操作按钮

**翻转按钮位置**：

```typescript
const [Form, formApi] = useVbenForm({
  actionButtonsReverse: true, // 翻转操作按钮位置
  // ...
});
```

**隐藏/显示按钮**：

```typescript
// 隐藏重置按钮
formApi.setState({ hiddenResetButton: true });

// 隐藏提交按钮
formApi.setState({ hiddenSubmitButton: true });

// 隐藏所有操作按钮
formApi.setState({ hiddenAction: true });

// 显示按钮
formApi.setState({
  hiddenResetButton: false,
  hiddenSubmitButton: false,
});
```

### 更新按钮样式

```typescript
// 更新重置按钮
formApi.setState({
  resetButtonOptions: {
    label: '清空',
    type: 'default',
  },
});

// 更新提交按钮
formApi.setState({
  submitButtonOptions: {
    label: '保存',
    type: 'primary',
  },
});
```

---

## 特殊配置项

### fieldMappingTime - 时间字段映射

自动将时间范围字段拆分为两个字段：

```typescript
{
  fieldMappingTime: [
    ['field4', ['phoneType', 'phoneNumber'], null]
    // 格式：[时间字段名, [开始字段名, 结束字段名], 格式化函数]
  ],
}
```

**效果**：

- 输入：`field4: ['2024-01-01', '2024-12-31']`
- 输出：`phoneType: '2024-01-01', phoneNumber: '2024-12-31'`

### disabledOnChangeListener - 禁用变更监听

用于组合字段，避免触发不必要的 onChange 事件：

```typescript
{
  fieldName: 'field4',
  label: '组合字段',
  component: markRaw(TwoFields),
  disabledOnChangeListener: false,  // 禁用 onChange 监听
}
```

### modelPropName - 自定义 v-model 属性名

用于非标准 v-model 的组件：

```typescript
{
  fieldName: 'field2',
  component: h(Input),
  modelPropName: 'value',  // 使用 value 而非 modelValue
}
```

### commonConfig - 通用配置

所有表单项共用的配置：

```typescript
{
  commonConfig: {
    // 所有表单项的组件属性
    componentProps: {
      class: 'w-full',
    },
    // 标签宽度
    labelClass: 'w-2/6',
  },
}
```

---

## 表单布局

```typescript
// 单列布局
formItemClass: 'md:col-span-12 sm:col-span-1';

// 两列布局
formItemClass: 'md:col-span-6 sm:col-span-1';

// 三列布局
formItemClass: 'md:col-span-4 sm:col-span-1';

// 四列布局
formItemClass: 'md:col-span-3 sm:col-span-1';
```

### 通用配置

通过 `commonConfig.formItemClass` 为所有表单项设置默认布局：

```typescript
{
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1',
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    // 单个字段可覆盖通用配置
    {
      fieldName: 'name',
      formItemClass: 'md:col-span-6 sm:col-span-1', // 覆盖为两列
    },
  ],
}
```

---

## 表单验证

### ⚠️ 重要说明

**Vben5 的 `rules` 只支持两个字符串值**：

- ✅ `'required'` - 必填验证
- ✅ `'selectRequired'` - 选择框必填

**其他所有验证都必须使用 Zod**！

### Zod 导入方式（⚠️ 关键）

```typescript
// ✅ 正确：从 #/adapter/form 导入
import { useVbenForm, z } from '#/adapter/form';

// ❌ 错误：不要直接从 zod 包导入
import { z } from 'zod'; // 错误！
```

### 内置规则

Vben5 仅支持两个内置字符串规则：

```typescript
// 必填验证
rules: 'required';

// 选择框必填
rules: 'selectRequired';
```

### Zod 规则

支持使用 Zod 定义复杂的验证规则：

```typescript
import { useVbenForm, z } from '#/adapter/form';

{
  fieldName: 'email',
  label: '邮箱',
  component: 'Input',
  rules: z.string().email('请输入有效的邮箱地址'),
}
```

### 常用验证示例

```typescript
import { useVbenForm, z } from '#/adapter/form';

const schema = [
  // 必填（使用内置规则）
  {
    fieldName: 'name',
    label: '姓名',
    component: 'Input',
    rules: 'required',
  },

  // 邮箱验证（使用 Zod）
  {
    fieldName: 'email',
    label: '邮箱',
    component: 'Input',
    rules: z.string().email('请输入有效的邮箱地址'),
  },

  // 手机号验证（使用 Zod）
  {
    fieldName: 'phone',
    label: '手机号',
    component: 'Input',
    rules: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号'),
  },

  // 数字范围
  {
    fieldName: 'age',
    label: '年龄',
    component: 'InputNumber',
    rules: z.number().min(18, '年龄必须大于18岁').max(60, '年龄必须小于60岁'),
  },

  // 字符串长度
  {
    fieldName: 'username',
    label: '用户名',
    component: 'Input',
    rules: z.string().min(3, '用户名至少3位').max(20, '用户名最多20位'),
  },

  // 自定义验证
  {
    fieldName: 'password',
    label: '密码',
    component: 'InputPassword',
    rules: z
      .string()
      .refine(
        (val) => /[A-Z]/.test(val) && /[a-z]/.test(val) && /[0-9]/.test(val),
        '密码必须包含大小写字母和数字',
      ),
  },
];
```

### ❌ 常见错误

```typescript
// ❌ 错误：这些字符串规则不存在！
rules: 'email'       // 不存在！
rules: 'phone'       // 不存在！
rules: 'url'         // 不存在！
rules: 'number'      // 不存在！

// ❌ 错误：zod 导入方式错误
import { z } from 'zod';  // 错误！

// ❌ 错误：使用数组形式的 rules（不支持）
rules: [
  { required: true, message: '请输入' },
  { pattern: /.../, message: '格式错误' },
]

// ❌ 错误：使用自定义 validator 数组
rules: [{ validator: myValidator }]

// ✅ 正确：使用 Zod
rules: z.string().email('请输入有效的邮箱地址')

// ✅ 正确：从 #/adapter/form 导入
import { useVbenForm, z } from '#/adapter/form';

// ✅ 正确：使用 z.refine() 实现自定义验证
rules: z.string().refine(
  (val) => /[A-Z]/.test(val) && /[a-z]/.test(val),
  '密码必须包含大小写字母'
)

// ✅ 正确：使用 dependencies.rules 实现多字段联动验证
// dependencies.rules 需要返回完整的验证规则，注意设置 required_error
{
  fieldName: 'confirmPassword',
  label: '确认密码',
  component: 'InputPassword',
  dependencies: {
    triggerFields: ['password'],
    rules: (values: any) => {
      return z
        .string({ required_error: '请再次输入密码' })  // 设置必填错误提示
        .min(8, '确认密码至少8位')
        .refine(
          (confirmPassword) => {
            return confirmPassword === values.password;
          },
          {
            message: '两次输入的密码不一致',
          },
        );
    },
  },
}

// ✅ 正确：数字字段处理空值
// 数字字段默认是必填的，清空时会报 "Expected number, received null"
rules: z
  .number({
    required_error: '请输入年龄',
    invalid_type_error: '请输入有效的数字',
  })
  .min(18, '年龄必须大于18岁')
  .max(100, '年龄必须小于100岁')
```

### ⚠️ 导入注意事项

```typescript
// ✅ 正确：只导入需要的
import { Page } from '@vben/common-ui';
import { useVbenForm, z } from '#/adapter/form';
import { Button, message, Card } from 'ant-design-vue';

// ❌ 错误：导入了但未使用
import { ref } from 'vue'; // 如果没使用 ref，不要导入
import { z } from 'zod'; // 错误！应该从 #/adapter/form 导入
```

---

## 依赖控制

通过 `dependencies` 实现字段间的联动控制：

### FormItemDependencies 属性

| 属性           | 类型             | 说明                 |
| -------------- | ---------------- | -------------------- |
| triggerFields  | string[]         | 触发字段列表         |
| show           | boolean/Function | 是否显示（CSS 隐藏） |
| if             | boolean/Function | 是否渲染（删除 DOM） |
| disabled       | boolean/Function | 是否禁用             |
| required       | Function         | 是否必填             |
| rules          | Function         | 动态规则             |
| componentProps | Function         | 动态组件属性         |

### ⚠️ 重要说明

**不要使用 `trigger` 函数！** `dependencies` 不支持 `trigger` 属性，也不能调用 `formApi.updateSchema()`。

### 示例1：显示/隐藏控制

```typescript
{
  fieldName: 'companyName',
  label: '公司名称',
  component: 'Input',
  dependencies: {
    triggerFields: ['userType'],
    show: (values) => values.userType === 'enterprise',
  },
}
```

### 示例2：动态必填

```typescript
{
  fieldName: 'email',
  label: '邮箱',
  component: 'Input',
  dependencies: {
    triggerFields: ['notificationType'],
    required: (values) => values.notificationType === 'email',
  },
}
```

### 示例3：动态组件属性

```typescript
{
  fieldName: 'city',
  label: '城市',
  component: 'Select',
  dependencies: {
    triggerFields: ['province'],
    componentProps: (values) => ({
      options: getCityOptions(values.province),
    }),
  },
}
```

### 示例4：隐藏字段（用于 ID 等）

```typescript
{
  fieldName: 'id',
  label: 'ID',
  component: 'Input',
  dependencies: {
    show: false,
    triggerFields: ['id'],
  },
}
```

### 示例5：组合使用

```typescript
{
  fieldName: 'reason',
  label: '请假原因',
  component: 'Textarea',
  dependencies: {
    triggerFields: ['leaveType'],
    // 同时控制显示和必填
    show: (values) => values.leaveType === 'other',
    required: (values) => values.leaveType === 'other',
  },
}
```

### ❌ 常见错误

```typescript
// ❌ 错误：不要使用 trigger 函数
dependencies: {
  triggerFields: ['leaveType'],
  trigger(values, formApi) {  // 错误！不支持 trigger
    formApi.updateSchema([...]);  // 错误！
  },
}

// ✅ 正确：使用 show、required、componentProps 等属性
dependencies: {
  triggerFields: ['leaveType'],
  show: (values) => values.leaveType === 'other',
  required: (values) => values.leaveType === 'other',
}
```

### ⚠️ TypeScript 类型注解

**必须为 dependencies 函数参数添加类型注解**：

```typescript
// ❌ 错误：参数无类型
dependencies: {
  triggerFields: ['leaveType'],
  show: (values) => values.leaveType === 'other',  // 错误！
  required: (values) => values.leaveType === 'other',  // 错误！
}

// ✅ 正确：添加 : any 类型
dependencies: {
  triggerFields: ['leaveType'],
  show: (values: any) => values.leaveType === 'other',
  required: (values: any) => values.leaveType === 'other',
}

// ✅ 正确：componentProps 也需要类型
dependencies: {
  triggerFields: ['department'],
  componentProps(values: any) {
    return {
      options: getOptions(values.department),
    };
  },
}
```

---

## 表单 API

### 常用方法

```typescript
const [Form, formApi] = useVbenForm({...});

// 获取表单值
const values = await formApi.getValues();

// 设置表单值
formApi.setValues({ name: '张三', age: 25 });

// 设置单个字段值
formApi.setFieldValue('name', '李四');

// 验证表单
const result = await formApi.validate();
if (result.valid) {
  // 验证通过
}

// 重置表单
formApi.resetForm();

// 禁用表单
formApi.disable();

// 启用表单
formApi.enable();

// 更新表单配置
formApi.setState({
  schema: newSchema,
});
```

### useStore 响应式监听

```typescript
const [Form, formApi] = useVbenForm({...});

// 监听表单状态变化
const store = formApi.useStore((state) => state.schema);
watch(store, (newSchema) => {
  console.log('Schema changed:', newSchema);
});
```

---

## Schema 动态更新

> ⚠️ **重要约束**：schema 更新必须通过 `formApi.setState()` 方法，不能直接修改传入的 schema ref。

### 核心规则

**必须使用 `formApi.setState()` 更新 schema**，否则会导致 ref 状态与 formApi 内部状态不一致，新字段无法正确渲染。

### 问题根因

- `useVbenForm` 初始化后，schema 的状态存储在 formApi 内部 Store 中
- 直接替换 ref（如 `schemaRef.value = [...]`）只会更新本地 ref
- formApi 内部状态不会同步，导致新字段无法渲染

### 正确方式

#### 1. 添加字段

```typescript
const handleAdd = () => {
  const newField = {
    fieldName: `field_${Date.now()}`,
    label: '新字段',
    component: 'Input',
    defaultValue: '',
    componentProps: { placeholder: '请输入' },
  };

  // 从 formApi 获取当前 schema
  const currentSchema = formApi.getState()?.schema ?? [];

  // 通过 setState 更新
  formApi.setState({
    schema: [...currentSchema, newField],
  });

  // 同步本地 ref（如果有）
  schemaRef.value = formApi.getState()?.schema ?? [];
};
```

#### 2. 更新字段（方式一：setState）

```typescript
const handleUpdate = () => {
  const currentSchema = formApi.getState()?.schema ?? [];

  formApi.setState({
    schema: currentSchema.map((item) => {
      if (item.fieldName === 'fieldName') {
        return {
          ...item,
          label: '新标签',
          defaultValue: '新默认值',
          componentProps: { ...item.componentProps, placeholder: '新占位符' },
        };
      }
      return item;
    }),
  });

  schemaRef.value = formApi.getState()?.schema ?? [];
};
```

#### 3. 更新字段（方式二：updateSchema）⭐ 推荐

```typescript
// updateSchema 是更推荐的更新方式，用于更新指定字段
formApi.updateSchema([
  {
    fieldName: 'fieldName',
    label: '新标签',
    defaultValue: '新默认值',
    componentProps: { placeholder: '新占位符' },
  },
]);
```

#### 4. 删除字段

```typescript
const handleDelete = () => {
  const currentSchema = formApi.getState()?.schema ?? [];

  formApi.setState({
    schema: currentSchema.filter((item) => item.fieldName !== 'fieldToDelete'),
  });

  schemaRef.value = formApi.getState()?.schema ?? [];
};
```

#### 5. 显隐控制

```typescript
const handleToggleVisibility = () => {
  const currentSchema = formApi.getState()?.schema ?? [];

  formApi.setState({
    schema: currentSchema.map((item) => {
      if (item.fieldName === 'fieldName') {
        return { ...item, hide: !item.hide };
      }
      return item;
    }),
  });

  schemaRef.value = formApi.getState()?.schema ?? [];
};
```

#### 6. 批量操作

```typescript
const handleBatchUpdate = () => {
  const currentSchema = formApi.getState()?.schema ?? [];

  formApi.setState({
    schema: currentSchema.map((item) => {
      // 多个字段的更新逻辑
      if (item.fieldName === 'field1') {
        return { ...item, label: '更新1' };
      }
      if (item.fieldName === 'field2') {
        return { ...item, hide: true };
      }
      return item;
    }),
  });

  schemaRef.value = formApi.getState()?.schema ?? [];
};
```

### 错误方式

```typescript
// ❌ 直接替换 ref（不会更新 formApi！）
schemaRef.value = [...schemaRef.value, newField];

// ❌ 使用 push（同样不会更新 formApi！）
schemaRef.value.push(newField);

// ❌ 在 handleValuesChange 中直接修改 schema
handleValuesChange: (values, fieldsChanged) => {
  if (fieldsChanged.includes('xxx')) {
    schemaRef.value = [...schemaRef.value, newField]; // 错误！
  }
}
```

### 配合 useStore 监听

```typescript
const [Form, formApi] = useVbenForm({...});

// 监听 schema 变化
const schemaStore = formApi.useStore((state) => state.schema);
watch(schemaStore, (newSchema) => {
  console.log('Schema updated:', newSchema);
  // 可以在这里同步更新本地 ref
  schemaRef.value = newSchema ?? [];
});
```

### 完整示例

```typescript
import { nextTick, ref } from 'vue';
import { useVbenForm } from '#/adapter/form';

// 本地 schema ref
const schemaRef = ref([...]);

// 创建表单
const [Form, formApi] = useVbenForm({
  schema: schemaRef.value,
  // ...
});

// 添加字段
async function handleAdd() {
  const currentSchema = formApi.getState()?.schema ?? [];
  formApi.setState({
    schema: [...currentSchema, { fieldName: 'new', label: '新字段', component: 'Input' }],
  });
  schemaRef.value = formApi.getState()?.schema ?? [];
  await nextTick();
}

// 更新字段（推荐方式）
async function handleUpdate() {
  formApi.updateSchema([
    { fieldName: 'name', label: '姓名(已更新)', defaultValue: '张三' },
  ]);
  schemaRef.value = formApi.getState()?.schema ?? [];
  await nextTick();
}

// 删除字段
async function handleDelete() {
  const currentSchema = formApi.getState()?.schema ?? [];
  formApi.setState({
    schema: currentSchema.filter((s) => !s.fieldName.startsWith('new_')),
  });
  schemaRef.value = formApi.getState()?.schema ?? [];
  await nextTick();
}
```

---

## 常用场景

### 场景1：搜索表单

```typescript
// ⚠️ 注意：搜索表单不要配置 formItemClass 和 rules
export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_name',
      label: '姓名',
      componentProps: {
        placeholder: '请输入姓名',
        allowClear: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'm_IN_status', // 使用 m_IN_ 支持多选
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        mode: 'multiple', // 开启多选模式
        options: [
          { label: '启用', value: 1 },
          { label: '禁用', value: 0 },
        ],
      },
    },
  ],
};
```

**搜索字段命名规范**：

- `m_LIKE_字段名`：模糊搜索（文本字段）
- `m_IN_字段名`：包含匹配（枚举字段，支持多选）
- `m_EQ_字段名`：精确匹配（唯一值）
- `m_BETWEEN_字段名`：范围搜索（日期、数字）

### 场景2：编辑表单（两列布局）

```typescript
export const formSchemas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1',
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'name',
      label: '姓名',
      component: 'Input',
      rules: 'required',
      componentProps: {
        placeholder: '请输入姓名',
        maxlength: 50,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'gender',
      label: '性别',
      component: 'RadioGroup',
      rules: 'required',
      componentProps: {
        options: [
          { label: '男', value: 1 },
          { label: '女', value: 2 },
        ],
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'address',
      label: '地址',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入地址',
        rows: 3,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1', // 占满整行
    },
  ],
};
```

### 场景3：折叠表单

```typescript
const [Form, formApi] = useVbenForm({
  schema: [...], // 多个字段
  showCollapseButton: true,
  collapsed: false,
  collapsedRows: 2, // 折叠时显示2行
  handleCollapsedChange: (collapsed) => {
    console.log('折叠状态变化:', collapsed);
  },
});
```

### 场景4：自定义操作按钮

```typescript
const [Form, formApi] = useVbenForm({
  schema: [...],
  showDefaultActions: true,
  submitButtonOptions: {
    content: '保存',
    type: 'primary',
  },
  resetButtonOptions: {
    content: '重置',
  },
  handleSubmit: async (values) => {
    console.log('提交:', values);
  },
  handleReset: () => {
    console.log('重置');
  },
});
```

### 场景5：紧凑模式

```typescript
const [Form, formApi] = useVbenForm({
  schema: [...],
  compact: true, // 移除表单项底部的验证信息空间
});
```

---

## 注意事项

### 搜索表单 vs 编辑表单

| 配置项        | 搜索表单      | 编辑表单    |
| ------------- | ------------- | ----------- |
| formItemClass | ❌ 不要配置   | ✅ 必须配置 |
| rules         | ❌ 不要配置   | ✅ 按需配置 |
| defaultValue  | ❌ 通常不需要 | ✅ 可配置   |
| allowClear    | ✅ 推荐配置   | ❌ 不需要   |

### 布局配置要点

1. **搜索表单**：
   - ❌ 不要配置 `formItemClass`
   - 搜索表单父容器有自己的布局方式
   - 配置了会导致布局错乱

2. **编辑表单**：
   - ✅ 必须配置 `formItemClass`
   - 使用 `md:col-span-X` 控制列数
   - 使用 `sm:col-span-1` 保证小屏单列

3. **wrapperClass**：
   - 设置整体栅格系统
   - 推荐：`'md:grid-cols-12 sm:grid-cols-1'`

### 依赖控制要点

1. **triggerFields**：
   - 必须配置，指定触发依赖的字段
   - 数组格式：`['field1', 'field2']`

2. **show vs if**：
   - `show`：CSS 隐藏（保留 DOM）
   - `if`：删除 DOM（不渲染）

3. **函数返回值**：
   - 返回 boolean：直接控制状态
   - 返回 Promise：支持异步判断

---

## 附录：常用组件类型

| 组件类型      | 说明     | 常用属性                           |
| ------------- | -------- | ---------------------------------- |
| Input         | 单行文本 | placeholder, maxlength             |
| Textarea      | 多行文本 | rows, maxlength, showCount         |
| InputNumber   | 数字输入 | min, max, precision                |
| Select        | 下拉选择 | options, allowClear                |
| RadioGroup    | 单选组   | options                            |
| CheckboxGroup | 多选组   | options                            |
| Switch        | 开关     | checkedChildren, unCheckedChildren |
| DatePicker    | 日期选择 | format, valueFormat                |
| RangePicker   | 日期范围 | format, showTime                   |
| ApiSelect     | 远程下拉 | api, labelField, valueField        |
| ApiDict       | 字典组件 | code, renderType, isBtn, mode      |
| Upload        | 文件上传 | action, maxSize, maxNumber         |

### ApiDict 字典组件详细说明

`ApiDict` 是项目中自定义的字典组件，自动从后端加载字典数据：

```typescript
{
  fieldName: 'status',
  label: '状态',
  component: 'ApiDict',
  componentProps: {
    code: 'yes_no',           // 字典编码
    allowClear: true,         // 允许清除
  },
}
```

#### 常用字典 code

| 字典 code                   | 说明     | 来源模块 |
| --------------------------- | -------- | -------- |
| `yes_no`                    | 是否     | 通用     |
| `sex`                       | 性别     | sys 模块 |
| `wf_process_type`           | 流程分类 | wf 模块  |
| `wf_process_submit_type`    | 提交类型 | wf 模块  |
| `wf_process_instance_state` | 流程状态 | wf 模块  |

#### renderType 渲染方式

```typescript
// 1. Select 单选（默认）
{
  component: 'ApiDict',
  componentProps: {
    code: 'yes_no',
    allowClear: true,
  },
}

// 2. Select 多选
{
  component: 'ApiDict',
  componentProps: {
    code: 'wf_process_type',
    allowClear: true,
    mode: 'multiple',  // 多选模式
  },
}

// 3. RadioGroup 单选框组（按钮样式）
{
  component: 'ApiDict',
  componentProps: {
    code: 'sex',
    allowClear: true,
    isBtn: true,              // 按钮样式
    renderType: 'RadioGroup', // 单选框组
  },
}

// 4. CheckboxGroup 复选框组（按钮样式）
{
  component: 'ApiDict',
  componentProps: {
    code: 'wf_process_submit_type',
    allowClear: true,
    isBtn: true,                  // 按钮样式
    renderType: 'CheckboxGroup',  // 复选框组
  },
}
```

#### ApiDict 常用属性

| 属性       | 类型    | 说明                                              |
| ---------- | ------- | ------------------------------------------------- |
| code       | string  | 字典编码（必填）                                  |
| allowClear | boolean | 是否显示清除按钮                                  |
| renderType | string  | 渲染类型：'Select'、'RadioGroup'、'CheckboxGroup' |
| isBtn      | boolean | 是否使用按钮样式                                  |
| mode       | string  | Select 模式：'multiple'（多选）                   |

---

> 💡 **提示**：本技能基于 Vben5 框架的实际实现，更多组件类型和配置可参考 `packages/@core/ui-kit/form-ui/src` 目录。
