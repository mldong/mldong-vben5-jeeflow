---
name: add-schema-component
description: 新增数据模型字段组件类型到SchemaField系统。当需要为表单字段添加新组件类型（如富文本编辑器、颜色选择器）、注册组件专属ext配置项、或扩展组件选择列表时使用此技能。
---

# 新增 Schema 字段组件

## 概述

在数据模型系统中为 SchemaField 新增一种可选的组件类型（如 `RichTextEditor`、`ColorPicker` 等）。

核心机制：

- 组件数据文件放在 `src/views/dev/schema-field/data/`，由 `import.meta.glob` 自动发现
- ext 配置遵循 `{组件名}_{属性名}` 命名约定，由 `toComponentProps()` 自动映射
- 类型定义放在 `src/components/form/types/`，设计器配置和组件 props 复用同一套类型

> ⚠️ **重要提醒**：新增组件后，需要同步更新以下技能文档：
>
> - [generate-schema 技能](../generate-schema/SKILL.md) - 在"组件专属配置（完整清单）"章节添加新组件的 ext 配置表
> - [schemas-optimization 技能](../schemas-optimization/SKILL.md) - 在"组件序号区间约定"和"组件类型对照表"章节添加新组件

> 数据结构参考：`.qoder/rules/schema-data-model.md` 第三章 SchemaField

---

## 类型复用架构

新增组件需要同时创建类型定义文件，实现**设计器配置**和**Vue组件props**的类型复用：

```
form/types/{ComponentName}.ts
├── {ComponentName}ComponentConfig  ← 设计器 ext 配置格式
└── {ComponentName}Props           ← Vue 组件 props 类型（继承 ComponentConfig）

form/components/{ComponentName}.vue
└── import type { {ComponentName}Props } from '../types'
```

**好处**：

1. 类型一次定义，设计器和组件复用
2. 便于 AI 理解组件配置结构
3. 新增组件时有标准模板可参考

---

## 工作流程

### 步骤 1：确定序号

查看 `src/views/dev/schema-field/data/` 现有文件，选择一个合适的序号前缀：

```
现有文件命名：{序号}.{组件名}.ts
  110.Input.ts           # 基础输入组件 (1xx)
  150.Select.ts          # 选择类组件 (1xx)
  180.ApiDict.ts         # API 类组件 (1xx)
  210.Upload.ts          # 高级组件 (2xx)
  800.TableLink.ts       # 展示类组件 (8xx)
  999.CustomComponent.ts # 自定义组件 (9xx)
```

**序号区间约定**：

| 区间    | 分类             | 示例                              |
| ------- | ---------------- | --------------------------------- |
| 100-170 | 基础表单控件     | Input, Select, RadioGroup, Switch |
| 175-204 | API 远程数据组件 | ApiDict, ApiSelect, ApiCascader   |
| 205-210 | 日期组件         | DatePicker, RangePicker           |
| 210+    | 高级/扩展组件    | Upload, TableLink                 |
| 900+    | 自定义/特殊组件  | CustomComponent                   |

在现有同类组件序号基础上递增即可，如新增一个 API 类组件放在 `205`。

### 步骤 2：创建组件 data 文件

文件路径：`src/views/dev/schema-field/data/{序号}.{组件名}.ts`

```typescript
// 文件模板
export default {
  label: '组件显示名', // 在下拉选项中显示的名称
  value: 'ComponentName', // 组件标识（PascalCase），即 column.component 的值
  type: 'form', // 'form' = 表单录入组件，'display' = 表格/详情回显组件
  // icon: 'ant-design:xxx-outlined',  // 可选：调色板显示图标
  props: [
    // ext 专属配置项列表，每项为一个 VbenForm schema 对象
    {
      fieldName: 'ext.{属性名}',
      label: '配置标签',
      component: 'Input', // 在配置表单中用什么组件来编辑这个属性
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    // ...更多配置项
  ],
};
```

**关键规则**：

1. **`fieldName` 必须以 `ext.` 开头**，在 `data/index.ts` 中会自动替换为 `ext.{组件名}_{属性名}`
2. **`type: 'form'`** 表示表单录入组件，会出现在 form-designer 调色板中；**`type: 'display'`** 表示纯回显组件（如 TableLink），只出现在 schema-field 管理页，不出现在 form-designer
3. **`label` 和 `value`** 决定组件在下拉列表中的显示和选中值
4. **每个 prop 项**本身就是一个简化版的 VbenForm schema 配置，用来在"模型字段编辑表单"中渲染该组件的专属配置区域
5. **支持的 prop 字段**：`fieldName`, `label`, `component`, `formItemClass`, `detailSpan`, `componentProps`, `defaultValue`, `dependencies`, `hideLabel`, `renderComponentContent`, `help`, `helpMessage`

### 步骤 3：创建类型定义文件

文件路径：`src/components/form/types/{component-name}.ts`

```typescript
/**
 * {ComponentName} 组件类型定义
 *
 * 类型复用说明：
 * - {ComponentName}ComponentConfig: 设计器 ext 配置格式
 * - {ComponentName}Props: Vue 组件 props 类型
 */

import type { CommonComponentOptionsItem } from './common';

/** {ComponentName} 组件配置（设计器 ext 存储格式） */
export interface {ComponentName}ComponentConfig {
  /** 属性1说明 */
  propA?: string;
  /** 属性2说明 */
  propB?: number;
  // ... 与 data 文件中 props 字段对应的配置
}

/** {ComponentName} Vue 组件 Props 类型 */
export interface {ComponentName}Props extends {ComponentName}ComponentConfig {
  /** 占位文本 */
  placeholder?: string;
  /** 当前值（v-model） */
  value?: any;
}
```

**然后在 `src/components/form/types/index.ts` 中添加导出**：

```typescript
export type { {ComponentName}ComponentConfig } from './{component-name}';
export type { {ComponentName}Props } from './{component-name}';
```

### 步骤 4：创建 Vue 组件（高级组件）

如果组件需要自定义实现，在 `src/components/form/components/` 下创建：

```vue
<script setup lang="ts">
import type { {ComponentName}Props } from '../types';

const props = withDefaults(defineProps<{ComponentName}Props>(), {
  propA: 'default',
  propB: 0,
  placeholder: '',
  value: undefined,
});

const emit = defineEmits<{
  (e: 'update:value', value: any): void;
}>();

// 组件实现...
</script>
```

### 步骤 5：验证自动发现

`src/views/dev/schema-field/data/index.ts` 使用 `import.meta.glob('./**/*.ts', { eager: true })` 自动扫描所有 `.ts` 文件。

新文件无需手动注册，`data/index.ts` 会自动：

- 将导出的对象推入 `componentData[]`（用于 schema-field 组件下拉）
- 若 `type !== 'display'`，同时推入 `formComponentData[]`（用于 form-designer）
- 将 `props` 数组展开推入 `componentPropsData[]`，并自动：
  - 设置 `dependencies` 使它只在选中该组件时显示
  - 将 `fieldName` 中的 `ext.` 替换为 `ext.{组件名}_`

### 步骤 6：检查是否需要转换层特殊处理

查看 `src/store/schema.ts` 的 `toComponentProps()` 函数，确认新组件是否需要特殊转换逻辑。

**不需要处理的情况**（绝大多数）：

- 组件的 ext 属性直接映射到 componentProps，`{组件名}_` 前缀自动剥离
- 不需要在 `toComponentProps()` 中加任何代码

**需要处理的情况**（少数）：

- 组件名需要动态替换（如 `CustomComponent` → 读取 `componentName`）
- 组件需要特殊 placeholder 生成规则
- 组件需要追加固定属性（如 `InputNumber` → `class: 'w-full'`）
- JSON 字符串属性需要 parse（如 `CustomComponent_params`）

如需特殊处理，在 `toComponentProps()` 的现有 switch/if 逻辑后追加：

```typescript
// src/store/schema.ts 约第 47 行附近
if (column.component === 'NewComponent') {
  // 特殊处理逻辑
}
```

### 步骤 7：重启开发服务器验证

新文件依赖 `import.meta.glob`，该 API 在 Vite 编译时解析，因此**必须重启开发服务器**才能生效。

```bash
pnpm dev
```

验证方式：

1. 进入 **在线开发 → 数据模型管理 → 模型字段 → 新增/编辑**
2. 在**组件类型**下拉中确认新组件出现
3. 选中新组件，确认专属配置项正确显示
4. 填完保存后，进入预览 Tab 验证动态表单渲染

---

## View 回显组件规范

### 组件命名与目录

所有 view 回显组件放在 `src/components/view/components/` 目录，文件名使用 kebab-case：

```
src/components/view/components/
├── user-select.vue    # 对应 UserSelect（form组件）
├── table-link.vue     # 纯展示组件（display类型）
├── api-select.vue     # 对应 ApiSelect（form组件）
└── ...
```

### type="form" 组件的 View 配套

**重要规则**：如果组件 `type="form"`（需要用户录入数据），**必须**同时创建对应的 view 回显组件，文件名与 form 组件同名：

| form 组件 | view 组件 | 说明 |
|-----------|-----------|------|
| `form/components/user-select.vue` | `view/components/user-select.vue` | 用户选择 → 回显用户名 |
| `form/components/api-select.vue` | `view/components/api-select.vue` | API选择 → 回显标签 |
| `form/components/upload.vue` | `view/components/upload.vue` | 上传 → 回显图片/文件 |

**示例：UserSelect 组件配套**

```vue
<!-- form 组件: src/components/form/components/user-select.vue -->
<!-- 用于表单录入，用户点击后打开抽屉/弹窗选择用户 -->

<!-- view 组件: src/components/view/components/user-select.vue -->
<!-- 用于详情页，根据用户ID回显用户名标签 -->
<template>
  <span>
    <Tag v-for="(name, index) in userNames" :key="index" color="blue">
      {{ name }}
    </Tag>
  </span>
</template>
```

### type="display" 组件

`type="display"` 表示**纯回显组件**，只用于表格列或详情展示，不需要对应的 form 组件：

| 组件 | 说明 |
|------|------|
| `TableLink` | 表格链接，纯展示 |
| `Default` | 默认回显，空值显示 `-` |

### View 组件的自动发现

`src/components/view/component-map.ts` 使用 `import.meta.glob` 自动扫描：

```typescript
const modules = import.meta.glob([
  './components/**/*.vue',                    // view/components/*.vue
  '../../views/**/components/view/*.vue',    // views/*/components/view/*.vue
], { eager: true });
```

**无需手动注册**，文件名自动转换为 PascalCase 作为组件标识。

### View 组件 Props 约定

```typescript
interface Props {
  // 当前值（v-model）
  value?: any;
  // 分隔符（用于多值回显）
  separator?: string;
}
```

---

## 完整示例：新增 EmojiPicker 组件

**步骤 1**：确定序号。这属于高级扩展组件，放在 `215`。

**步骤 2**：创建 `src/views/dev/schema-field/data/215.EmojiPicker.ts`：

```typescript
export default {
  label: '表情选择器',
  value: 'EmojiPicker',
  type: 'form',
  props: [
    {
      fieldName: 'ext.size',
      label: '尺寸',
      component: 'Select',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 'medium',
      componentProps: {
        class: 'w-full',
        options: [
          { label: '小', value: 'small' },
          { label: '中', value: 'medium' },
          { label: '大', value: 'large' },
        ],
      },
    },
    {
      fieldName: 'ext.maxEmojis',
      label: '最大表情数',
      component: 'InputNumber',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      defaultValue: 1,
      componentProps: {
        min: 1,
        max: 50,
      },
    },
  ],
};
```

**步骤 3**：无需手动注册，`import.meta.glob` 自动发现。

**步骤 4**：创建类型定义文件 `src/components/form/types/emoji-picker.ts`：

```typescript
export interface EmojiPickerComponentConfig {
  size?: 'small' | 'medium' | 'large';
  maxEmojis?: number;
}

export interface EmojiPickerProps extends EmojiPickerComponentConfig {
  placeholder?: string;
  value?: any;
}
```

**步骤 5**：创建 Vue 组件（如需自定义实现）。

**步骤 5.1**：Form 组件 `src/components/form/components/EmojiPicker.vue`（如需）。

**步骤 5.2**：View 回显组件 `src/components/view/components/emoji-picker.vue`（必须）：

```vue
<script setup lang="ts">
import { ref, watch } from 'vue';
import { Tag } from 'ant-design-vue';

interface Props {
  value?: string | string[];
}
const props = withDefaults(defineProps<Props>(), {
  value: undefined,
});

const emojis = ref<string[]>([]);
watch(
  () => props.value,
  (val) => {
    emojis.value = val ? (Array.isArray(val) ? val : [val]) : [];
  },
  { immediate: true },
);
</script>

<template>
  <span>
    <Tag v-for="(emoji, index) in emojis" :key="index">{{ emoji }}</Tag>
    <template v-if="emojis.length === 0">-</template>
  </span>
</template>
```

**步骤 6**：检查 `toComponentProps()`——不需要特殊处理。此组件配置为：

- `ext.EmojiPicker_size` → 自动映射为 `componentProps.size`
- `ext.EmojiPicker_maxEmojis` → 自动映射为 `componentProps.maxEmojis`

**步骤 7**：重启开发服务器验证。

---

## 扩展：同时需要自定义表单/查看组件

如果新组件不是 ant-design-vue 或 vben 内置的，需要在项目中实现对应的表单组件和查看组件：

1. **表单组件**：`src/views/dev/schema-field/components/form/{component-name}.vue`
   - 用于模型字段配置表单中渲染该组件的特殊配置区域
   - 只有 prop 项的 `component` 值为非标准组件时才需要

2. **查看组件**：`src/views/dev/schema-field/components/view/{component-name}.vue`
   - 用于详情页展示该配置的值

如果 prop 项只使用 Input、Select、Switch 等标准组件，则不需要创建额外的 form/view 组件。

---

## 参考示例：ApiSelectTable 类型定义

完整的类型定义参考：`src/components/form/types/api-select-table.ts`

```typescript
export interface ApiSelectTableComponentConfig {
  api?: string;
  columns?: CommonComponentOptionsItem[];
  labelField?: string;
  valueField?: string;
  modalType?: 'drawer' | 'modal';
  searchKeys?: CommonComponentOptionsItem[];
  width?: number;
  multiple?: boolean;
}

export interface ApiSelectTableProps extends ApiSelectTableComponentConfig {
  placeholder?: string;
  showSearch?: boolean;
  params?: Record<string, any>;
  value?: any;
}
```

对应的 Vue 组件参考：`src/components/form/components/api-select-table.vue`

---

## 检查清单

### data 文件

- [ ] 文件名符合 `{序号}.{组件名}.ts` 规范
- [ ] `label` 清晰描述组件用途
- [ ] `value` 为 PascalCase 的组件标识
- [ ] `type` 正确设置（`'form'` 或 `'display'`）
- [ ] 所有 prop 的 `fieldName` 以 `ext.` 开头

### 类型定义文件

- [ ] 创建 `src/components/form/types/{component-name}.ts`
- [ ] 定义 `{ComponentName}ComponentConfig` 接口
- [ ] 定义 `{ComponentName}Props extends {ComponentName}ComponentConfig` 接口
- [ ] 在 `src/components/form/types/index.ts` 中导出

### Vue 组件（如需自定义实现）

**Form 组件**（`type="form"`）：

- [ ] 创建 `src/components/form/components/{ComponentName}.vue`
- [ ] 使用 `import type { {ComponentName}Props } from '../types'`
- [ ] 正确实现 `defineEmits<{ update:value }>()`

**View 回显组件**（必须配套创建）：

- [ ] 创建 `src/components/view/components/{component-name}.vue`（同名）
- [ ] 接收 `value` prop，根据值回显展示
- [ ] 多选时使用 `Tag` 组件展示多个标签

### 验证

- [ ] 检查 `toComponentProps()` 是否需要特殊处理
- [ ] 重启开发服务器验证
- [ ] 在模型字段编辑页确认组件可选
- [ ] 确认专属配置项正确渲染
- [ ] 预览 Tab 验证动态表单渲染正确
- [ ] 详情页验证 view 组件正确回显
