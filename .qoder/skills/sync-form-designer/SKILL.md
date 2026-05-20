---
name: sync-form-designer
description: 将schema-field新增的ext配置同步到form-designer可视化设计器。当schema-field管理页新增ext字段、form-designer缺少配置项、或需要保持两套编辑UI同步时使用此技能。
---

# 同步 form-designer

## 概述

form-designer 与 schema-field 是**两套并行 UI，编辑同一份 Schema 数据**。当 schema-field 的 ext 配置新增或变更后，必须同步更新 form-designer 对应的 Tab，否则设计器中无法配置新增的属性。

> 映射关系参考：`.qoder/rules/schema-data-model.md` 第七章

---

## 同步流程

### 步骤 1：判断 ext 归属

根据新增 ext 的用途，判断应同步到哪个 Tab：

| ext 类型 | 同步目标 | 示例 |
|----------|---------|------|
| Schema 级全局属性 | **FormProps Tab** | `ext.layout`, `ext.async`, `ext.dialogWidth` |
| 字段级基础属性 | **ControlProps Tab** | `fieldSize`, `dataType`, `nullable`, `defaultValue` |
| 字段级渲染控制 | **ControlProps Tab** | `ext.help`, `ext.placeholder`, `ext.addHide`, `ext.required` |
| 字段级搜索/表格相关 | **ControlProps Tab** | `ext.search`, `ext.searchType`, `ext.minWidth`, `ext.width` |
| 组件专属 `{组件}_{属性}` | ComponentProps Tab | ✅ 自动同步，跳过 |

### 步骤 2：追加 FormProps Tab（form-props.vue）

文件：`src/components/form-designer/components/form-props.vue`

在 `schema` 数组中追加配置项，遵循以下模板：

```typescript
{
  fieldName: 'ext字段名',     // 不带 ext. 前缀，如 'searchLayout'
  label: '配置标签',
  component: '组件类型',
  defaultValue: 默认值,
  componentProps: {
    class: 'w-full',
    placeholder: '请选择/请输入...',
    // ...其他组件属性
  },
  dependencies: {
    triggerFields: ['ext字段名'],
    trigger(values: any) {
      if (Object.keys(props.value || {}).length > 0) {
        emits('update:value', {
          ...props.value,
          ext: {
            ...props.value?.ext,
            ...values,
          },
        });
      }
    },
  },
},
```

**关键点**：
- `fieldName` **不带** `ext.` 前缀（由 form-props.vue 在 trigger 中写入 `ext.xxx`）
- `trigger` 中通过 `emits('update:value', { ext: { ...values } })` 回写到 `record.ext`
- 使用 `ApiRadioGroup` + `isBtn: true` 实现按钮组，`ApiDict` 实现字典选择

### 步骤 3：追加 ControlProps Tab（control-props.vue）

文件：`src/components/form-designer/components/control-props.vue`

在 `formSchema` 数组中追加配置项：

```typescript
{
  fieldName: '字段名',        // 基础字段如 'fieldSize'，或 ext 字段如 'ext.help'
  label: '配置标签',
  component: '组件类型',
  defaultValue: 默认值,
  componentProps: {
    class: 'w-full',
    placeholder: '请输入...',
    // 如果是字典类型
    code: '字典编码',
    isBtn: true,
    renderType: 'RadioGroup',
  },
  // 如果需要依赖联动
  dependencies: {
    triggerFields: ['字段名', 'ext'],
    trigger(values: any) {
      if (values.remark && values.fieldName) {
        currentRow.value = {
          ...currentRow.value,
          ...values,
        };
      }
    },
  },
},
```

**关键点**：
- `fieldName` 如果是 ext 属性，带 `ext.` 前缀（如 `ext.help`）
- `fieldName` 如果是基础字段，不带前缀（如 `fieldSize`）
- `trigger` 中将 values 合并回 `currentRow`，由 `currentRow` setter 负责写入 `record.columns[currentIndex]`
- `ext` 对象采用**合并策略**（`{ ...columns[i].ext, ...val.ext }`），保持原有 ext 不丢失

### 步骤 4：更新 handleAdd 默认值（form-designer.vue）

文件：`src/components/form-designer/form-designer.vue`

`handleAdd` 函数创建新字段时的 `ext: {}`，应与 schema-field 表单的 defaults 对齐：

```typescript
const handleAdd = (item: any) => {
  const columns = props.record?.columns || [];
  const indexToInsertAfter =
    currentIndex.value === -1 ? columns.length - 1 : currentIndex.value;
  columns.splice(indexToInsertAfter + 1, 0, {
    fieldName: `${item.value}_${props.record.columns.length}`,
    remark: `${item.label}_${props.record.columns.length}`,
    component: item.value,
    schemaId: props.record.id,
    ext: {
      addHide: 0,
      editHide: 0,
      viewHide: 0,
      listHide: 0,
      required: 0,
      search: 0,
      span: 12,
      // ...其他默认值
    },
  });
  // ...
};
```

### 步骤 5：验证

1. 进入 **在线开发 → 数据模型管理 → 行操作 → 表单设计**
2. 在左侧面板点击组件，确认新增字段带上了默认 ext 值
3. 点击中间表单中的某个字段，选中它
4. 右侧切换到对应的 Tab，确认新增的配置项正确显示
5. 修改配置项值，切换到另一个 Tab 再切回来，确认值没有丢失

---

## 完整示例：同步 ext.help 到 ControlProps

假设 schema-field 管理页新增了 `ext.help` 配置，需要在 form-designer 同步。

**步骤 1**：`ext.help` 属于"字段级渲染控制" → ControlProps Tab

**步骤 2**：编辑 `control-props.vue`，在 `formSchema` 中追加：

```typescript
{
  fieldName: 'ext.help',
  label: '提示语',
  component: 'Textarea',
  componentProps: {
    placeholder: '请输入提示语',
    allowClear: true,
  },
  dependencies: {
    triggerFields: ['ext.help'],
    trigger(values: any) {
      if (values.remark && values.fieldName) {
        currentRow.value = {
          ...currentRow.value,
          ...values,
        };
      }
    },
  },
},
```

**步骤 3**：验证：选中字段 → 切换 ControlProps Tab → 修改提示语 → 切走再回来 → 值保留。

---

## 完整示例：同步 ext.async 到 FormProps

**步骤 1**：`ext.async` 属于"Schema 级全局属性" → FormProps Tab

**步骤 2**：编辑 `form-props.vue`，在 `schema` 中追加：

```typescript
{
  fieldName: 'async',
  label: '异步元数据',
  component: 'ApiRadioGroup',
  defaultValue: true,
  componentProps: {
    class: 'w-full',
    isBtn: true,
    api: () => {
      return Promise.resolve([
        { label: '异步', value: true },
        { label: '同步', value: false },
      ]);
    },
  },
  dependencies: {
    triggerFields: ['async'],
    trigger(values: any) {
      if (Object.keys(props.value || {}).length > 0) {
        emits('update:value', {
          ...props.value,
          ext: {
            ...props.value?.ext,
            ...values,
          },
        });
      }
    },
  },
},
```

**步骤 3**：验证：选中表单设计器 → 切换 FormProps Tab → 修改"异步元数据" → 确认值回写。

---

## 检查清单

- [ ] 确认 ext 归属（FormProps / ControlProps / 自动同步）
- [ ] FormProps Tab 中 `fieldName` 不带 `ext.` 前缀
- [ ] ControlProps Tab 中 ext 字段的 `fieldName` 带 `ext.` 前缀
- [ ] `trigger` 回写逻辑正确（FormProps 写 `record.ext`，ControlProps 写 `currentRow`）
- [ ] 选择正确的表单组件（boolean 型用 ApiDict/ApiRadioGroup，文本用 Input/Textarea）
- [ ] `defaultValue` 与 schema-field 表单一致
- [ ] handleAdd 默认值与 schema-field 对齐
- [ ] 在 form-designer 中验证新增配置项的正确渲染和回写
