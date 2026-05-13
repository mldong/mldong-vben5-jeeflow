# Vben5 表单使用技能

本文档提供 Vben5 框架表单组件的完整使用指南，包括表单配置、API 使用、布局控制等。

## 📋 目录

- [基础用法](#基础用法)
- [表单配置](#表单配置)
- [表单布局](#表单布局)
- [表单验证](#表单验证)
- [依赖控制](#依赖控制)
- [表单 API](#表单-api)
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
|------|------|--------|------|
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
| handleValuesChange | Function | - | 值变化回调 |

### FormSchema 字段配置

每个表单字段通过 `FormSchema` 对象配置：

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| fieldName | string | ✅ | 字段名（表单值的 key） |
| label | string | - | 字段标签 |
| component | string | ✅ | 组件类型 |
| componentProps | object | - | 组件属性 |
| rules | string/object | - | 验证规则 |
| defaultValue | any | - | 默认值 |
| dependencies | object | - | 依赖控制 |
| formItemClass | string | - | 表单项 class（控制栅格布局） |
| hide | boolean | - | 是否隐藏 |
| ifDetail | boolean | - | 是否在详情模式显示 |
| description | string | - | 帮助信息 |
| suffix | string | - | 后缀 |

---

## 表单布局

### 栅格布局系统

Vben5 表单使用 Tailwind CSS 的 Grid 布局系统：

```typescript
// 12 栅格系统
wrapperClass: 'md:grid-cols-12 sm:grid-cols-1'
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

```typescript
// 单列布局
formItemClass: 'md:col-span-12 sm:col-span-1'

// 两列布局
formItemClass: 'md:col-span-6 sm:col-span-1'

// 三列布局
formItemClass: 'md:col-span-4 sm:col-span-1'

// 四列布局
formItemClass: 'md:col-span-3 sm:col-span-1'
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

### 内置规则

Vben5 提供常用的内置验证规则：

```typescript
// 必填验证
rules: 'required'

// 选择框必填
rules: 'selectRequired'
```

### Zod 规则

支持使用 Zod 定义复杂的验证规则：

```typescript
import { z } from 'zod';

{
  fieldName: 'email',
  label: '邮箱',
  component: 'Input',
  rules: z.string().email('请输入有效的邮箱地址'),
}
```

### 常用验证示例

```typescript
const schema = [
  // 必填
  {
    fieldName: 'name',
    label: '姓名',
    component: 'Input',
    rules: 'required',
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
];
```

---

## 依赖控制

通过 `dependencies` 实现字段间的联动控制：

### FormItemDependencies 属性

| 属性 | 类型 | 说明 |
|------|------|------|
| triggerFields | string[] | 触发字段列表 |
| show | boolean/Function | 是否显示（CSS 隐藏） |
| if | boolean/Function | 是否渲染（删除 DOM） |
| disabled | boolean/Function | 是否禁用 |
| required | Function | 是否必填 |
| rules | Function | 动态规则 |
| componentProps | Function | 动态组件属性 |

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
      fieldName: 'm_IN_status',  // 使用 m_IN_ 支持多选
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        mode: 'multiple',  // 开启多选模式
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

| 配置项 | 搜索表单 | 编辑表单 |
|--------|----------|----------|
| formItemClass | ❌ 不要配置 | ✅ 必须配置 |
| rules | ❌ 不要配置 | ✅ 按需配置 |
| defaultValue | ❌ 通常不需要 | ✅ 可配置 |
| allowClear | ✅ 推荐配置 | ❌ 不需要 |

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

| 组件类型 | 说明 | 常用属性 |
|----------|------|----------|
| Input | 单行文本 | placeholder, maxlength |
| Textarea | 多行文本 | rows, maxlength, showCount |
| InputNumber | 数字输入 | min, max, precision |
| Select | 下拉选择 | options, allowClear |
| RadioGroup | 单选组 | options |
| CheckboxGroup | 多选组 | options |
| Switch | 开关 | checkedChildren, unCheckedChildren |
| DatePicker | 日期选择 | format, valueFormat |
| RangePicker | 日期范围 | format, showTime |
| ApiSelect | 远程下拉 | api, labelField, valueField |
| ApiDict | 字典组件 | code, renderType |
| Upload | 文件上传 | action, maxSize, maxNumber |

---

> 💡 **提示**：本技能基于 Vben5 框架的实际实现，更多组件类型和配置可参考 `packages/@core/ui-kit/form-ui/src` 目录。
