# mldong-vben5 技能索引

> **⚠️ 分支管理规范**：
>
> - **master 分支**（基础版）：维护前端基础技能和 `SKILL_DEVELOPMENT_PROGRESS.md`
> - **feature/wf 分支**（工作流版）：包含前端基础技能 + 工作流专属技能，维护 `SKILL_WF_PROGRESS.md`
> - **合并规范**：
>   - 前端基础技能更新 → 只修改 `SKILL_DEVELOPMENT_PROGRESS.md`（在 master 分支）
>   - 工作流技能更新 → 只修改 `SKILL_WF_PROGRESS.md`（在 feature/wf 分支）
>   - 严禁在 feature/wf 分支修改 `SKILL_DEVELOPMENT_PROGRESS.md` 中的工作流相关内容
>   - 通过 `git merge master` 同步基础技能，避免冲突

## 📋 技能列表

本目录包含 mldong-vben5 快速开发框架的所有 AI 助手技能文件。

### ✅ 已完成的技能

| 序号 | 技能名称 | 目录 | 对应文档 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | crud | `crud/` | CRUD 源码范例 | 真实接口契约 + AI 直接编写页面 |
| 2 | schemas-optimization | `schemas-optimization/` | Schemas 优化 | Schemas 智能优化 |
| 3 | vben5-form | `vben5-form/` | Vben5 表单 | Vben5 表单组件使用指南 |
| 4 | vben5-grid | `vben5-grid/` | Vben5 表格 | Vben5 表格组件使用指南 |
| 5 | vben5-route | `vben5-route/` | Vben5 路由 | Vben5 路由配置使用指南 |
| 6 | add-schema-component | `add-schema-component/` | 新增 Schema 组件 | 新增数据模型字段组件类型 |
| 7 | sync-form-designer | `sync-form-designer/` | 同步 form-designer | 将 ext 配置同步到可视化设计器 |
| 8 | vben5-modal-drawer | `vben5-modal-drawer/` | Modal/Drawer | Vben5 弹窗和抽屉组件使用指南 |

### ⏳ 待开发的技能

| 序号 | 技能名称         | 对应文档       | 优先级 | 说明               |
| ---- | ---------------- | -------------- | ------ | ------------------ |
| 7    | api-generator    | API 接口       | P1     | API 接口生成规范   |
| 8    | workflow         | 工作流设计器   | P2     | 工作流引擎使用指南 |
| 9    | state-management | Pinia 状态管理 | P2     | 状态管理最佳实践   |
| 10   | auth             | 认证授权       | P3     | 登录认证流程       |

## 🎯 使用方式

### 在 AI 对话中使用

当你在 AI 编辑器中需要执行特定任务时，可以直接引用技能名称：

```
请使用 crud 技能，依据已提供的学生接口契约，参考项目中的普通 CRUD 页面实现学生管理
```

AI 助手会自动加载对应的技能文件并按照规范执行。

### 技能触发关键词

| 序号 | 技能名称 | 触发关键词 |
| --- | --- | --- |
| 1 | crud | CRUD、生成代码、增删改查、列表页、详情页 |
| 2 | schemas-optimization | Schemas 优化、表单优化、表格优化、字段识别 |
| 3 | vben5-form | 表单、useVbenForm、表单布局、表单验证 |
| 4 | vben5-grid | 表格、useVbenVxeGrid、表格配置、搜索表单 |
| 5 | vben5-route | 路由、菜单配置、activePath、权限配置 |
| 6 | add-schema-component | 新增组件、Schema组件扩展、ext配置注册 |
| 7 | sync-form-designer | 同步设计器、form-designer、可视化设计器同步 |
| 8 | vben5-modal-drawer | 弹窗、抽屉、Modal、Drawer、useVbenModal、useVbenDrawer |

## 📖 技能详细说明

### 1. crud

**功能**：根据真实接口契约与仓内 CRUD 源码范例，由 AI 直接编写页面，不要求导入或维护后端数据模型

**使用场景**：

- 按业务需求和接口契约开发 CRUD 模块
- 参考普通、树形或主从页面编写列表、表单与详情
- 在已有模块上按需求增量修改，不覆盖重生成

**输出**（按需求创建）：

- index.vue（列表页）
- form.vue（表单页）
- detail.vue（详情页）
- schemas/index.ts（本地组件配置）
- api/{module}/{name}.ts（真实 API 封装）
- 路由、菜单及按钮权限配置与相关语言键

旧生成器只在用户明确选择元数据生成方式时使用；动态表单和设计器机制保留。

### 2. schemas-optimization

**功能**：依据真实字段契约优化本地 Schemas 配置

**使用场景**：

- 调整已有 schemas/index.ts，不限制其创建方式
- 核对字典编码、字段类型及搜索支持面，不按字段名猜测
- 统一组件使用规范

**输出**：

- 优化后的表格列配置
- 优化后的搜索表单配置
- 优化后的表单字段配置

### 3. vben5-form

**功能**：Vben5 表单组件使用指南

**使用场景**：

- 使用 useVbenForm 创建表单
- 配置表单布局和验证
- 实现字段依赖控制

**输出**：

- 表单配置示例
- 布局控制代码
- 验证规则示例

### 4. vben5-grid

**功能**：Vben5 表格组件使用指南

**使用场景**：

- 使用 useVbenVxeGrid 创建表格
- 配置搜索表单和工具栏
- 实现分页和排序

**输出**：

- 表格配置示例
- 搜索表单集成代码
- 工具栏自定义示例

### 5. vben5-route

**功能**：Vben5 路由配置使用指南

**使用场景**：

- 配置路由 meta 属性（activePath、perms、hideInMenu 等）
- 菜单高亮和激活路径设置
- 按钮权限配置（btns）
- 前端路由同步到后端

**输出**：

- 路由配置示例
- 菜单同步指南
- 权限配置示例

### 6. add-schema-component

**功能**：新增数据模型字段组件类型到 SchemaField 系统

**使用场景**：

- 为表单字段添加新组件类型（如富文本编辑器、颜色选择器）
- 注册组件专属 ext 配置项
- 扩展组件选择列表

**输出**：

- 组件 data 配置文件
- ext 专属配置项注册
- 转换层适配（如需要）

### 7. sync-form-designer

**功能**：将 schema-field 新增 ext 配置同步到 form-designer 可视化设计器

**使用场景**：

- schema-field 管理页新增 ext 配置项后
- form-designer 缺少配置项需要补充
- 保持两套编辑 UI 同步

**输出**：

- FormProps/ControlProps Tab 配置项更新
- handleAdd 默认值对齐
- 同步验证结果

### 8. vben5-modal-drawer

**功能**：Vben5 Modal 和 Drawer 组件使用指南

**使用场景**：

- 使用 useVbenModal 创建弹窗
- 使用 useVbenDrawer 创建抽屉
- 表单弹窗、表单抽屉开发
- 弹窗与抽屉的 API 方法和回调钩子

**输出**：

- Modal 使用模式
- Drawer 使用模式
- API 方法详解
- 回调钩子说明
- 真实场景示例

## 🔧 多平台支持

本技能系统支持以下 AI 编辑器平台：

| 平台     | 目录               | 格式     | 状态        |
| -------- | ------------------ | -------- | ----------- |
| Qoder    | `.qoder/skills/`   | SKILL.md | ✅ 原生支持 |
| Cursor   | `.cursor/rules/`   | .mdc     | 🔄 需转换   |
| Trae     | `.trae/rules/`     | .md      | 🔄 需转换   |
| Copilot  | `.github/`         | .md      | 🔄 需转换   |
| Windsurf | `.windsurf/rules/` | .md      | 🔄 需转换   |

详细的跨平台配置指南请查看：[MULTI_PLATFORM_SKILL_SETUP.md](../MULTI_PLATFORM_SKILL_SETUP.md)

## 📝 技能文件格式

### Qoder 格式（标准）

```markdown
---
name: skill-name
description: 技能描述
---

# 技能标题

## 概述

...

## 使用流程

...

## 示例代码

...
```

## 🚀 开发新技能

### 步骤 1：创建技能目录

```bash
mkdir -p .qoder/skills/{skill-name}
```

### 步骤 2：创建 SKILL.md

```bash
touch .qoder/skills/{skill-name}/SKILL.md
```

### 步骤 3：编写技能内容

按照标准格式编写技能文档，包含：

- YAML Front Matter（name, description）
- 概述
- 使用流程
- 代码示例
- 注意事项

### 步骤 4：更新索引

在 `SKILLS.md` 中添加新技能信息。

## 📊 技能开发优先级

按照前端开发需求排序：

1. ✅ CRUD 代码生成（已完成）
2. ✅ Schemas 优化（已完成）
3. ✅ Vben5 表单（已完成）
4. ✅ Vben5 表格（已完成）
5. ⏳ API 接口生成（待开发）
6. ⏳ 工作流设计器（待开发）

## 🔗 相关文档

- [快速开始](../../README.md)
- [CRUD 开发流程](crud/SKILL.md)（默认入口）
- [旧代码生成器](../../generate/)（仅显式选择元数据生成时使用）
- [规则索引](../rules/RULES.md) - 🆕 项目规范索引
- [编码规范](../rules/coding-standards.md) - 目录结构、命名、CRUD开发规范
- [多平台构建指南](../BUILD_GUIDE.md) - 一键生成多个 AI 编辑器格式
- [分支管理规范](../BRANCH_RULES.md)
- [开发进度](../SKILL_DEVELOPMENT_PROGRESS.md)

## 💡 使用建议

1. **按优先级开发**：优先使用已完成的技能（crud、schemas-optimization）
2. **遵循规范**：严格按照技能文档中的规范执行
3. **验证输出**：生成代码后检查是否符合项目规范
4. **持续改进**：遇到问题及时更新技能文档

## 📞 支持

如有问题或建议：

1. 查阅对应文档
2. 检查技能文件内容
3. 提交 Issue 或 PR
