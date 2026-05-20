---
trigger: always_on
---

# 规则索引 - mldong-vben5

> **类型**: Rules（规则）- 始终生效  
> **最后更新**: 2026-05-20

## 📋 什么是规则？

规则是项目的开发规范和约定，AI 会在所有对话中**始终遵守**这些规则，无需手动触发。

### 规则 vs 技能

| 类型               | 作用域   | 触发方式 | 示例                         |
| ------------------ | -------- | -------- | ---------------------------- |
| **Rules（规则）**  | 全局     | 始终生效 | 命名规范、代码风格、目录结构 |
| **Skills（技能）** | 特定任务 | 手动触发 | CRUD生成、Schemas优化        |

---

## 📚 规则列表

### 🟢 始终生效（always_on）

| # | 规则文件 | 说明 | 触发方式 |
| --- | --- | --- | --- |
| 1 | [coding-standards.md](coding-standards.md) | 编码规范（目录结构、命名、CRUD开发） | 全局生效 |
| 2 | [naming-conventions.md](naming-conventions.md) | 命名规范（文件、目录、变量） | 全局生效 |
| 3 | [component-usage.md](component-usage.md) | 组件使用规范（Modal、Drawer、TableAction） | 全局生效 |
| 4 | [icon-usage.md](icon-usage.md) | 图标使用规范（Icon组件、Iconify图标） | 全局生效 |

### 🟡 按文件匹配（glob）

| # | 规则文件 | 说明 | 匹配模式 |
| --- | --- | --- | --- |
| 5 | [api-standards.md](api-standards.md) | API 接口编写规范 | `src/api/**/*.ts` |
| 6 | [page-standards.md](page-standards.md) | 页面开发规范（列表/表单/详情） | `src/views/**/*.vue` |
| 7 | [route-standards.md](route-standards.md) | 路由配置与菜单同步规范 | `src/router/**/*.ts` |

### 🔵 AI 决策触发（model_decision）

| # | 规则文件 | 说明 | 适用场景 |
| --- | --- | --- | --- |
| 8 | [extension-patterns/README.md](extension-patterns/README.md) | 7 种扩展功能开发模式 | 复杂业务场景 |
| 9 | [schema-data-model.md](schema-data-model.md) | 数据模型三层数据结构与 ext 配置规范 | Schema 配置、表单/表格动态生成 |

### 🔄 待定义的规则

| #   | 规则文件        | 说明                            | 状态      |
| --- | --------------- | ------------------------------- | --------- |
| 3   | architecture.md | 架构规范（路由、状态管理、API） | 🔄 待定义 |
| 4   | git-commit.md   | Git 提交规范                    | 🔄 待定义 |
| 5   | testing.md      | 测试规范                        | 🔄 待定义 |
| 6   | performance.md  | 性能优化规范                    | 🔄 待定义 |
| 7   | security.md     | 安全规范                        | 🔄 待定义 |

---

## 🎯 核心规范概览

### 目录结构规范

**标准 CRUD 模块**：

```
src/views/{module}/{entity}/
├── index.vue          # 入口文件（可选）
├── list.vue           # 列表页（核心）
├── form.vue           # 表单页（新增/编辑）
├── detail.vue         # 详情页
└── schemas/
    └── index.ts       # 元数据配置
```

### API 命名规范

```typescript
// 标准 CRUD：{module}{Entity}{Action}
sysRolePage; // 分页查询
sysRoleSave; // 新增
sysRoleUpdate; // 修改
sysRoleRemove; // 删除
sysRoleDetail; // 详情

// 特殊操作：直接动作名称（camelCase）
resetPassword; // 重置密码
grantRole; // 授权角色
locked; // 锁定

// 参数统一使用 data: any
export async function sysRolePage(data: any) {
  return requestClient.post('/sys/role/page', data);
}
```

### 文件命名规范

| 类型                | 规范       | 示例                          |
| ------------------- | ---------- | ----------------------------- |
| **模块目录**        | kebab-case | `sys/user`, `biz/student`     |
| **Vue 文件**        | kebab-case | `list.vue`, `form.vue`        |
| **组件文件**        | kebab-case | `table-action`, `icon-picker` |
| **API 文件**        | kebab-case | `role.ts`, `user.ts`          |
| **TypeScript 文件** | kebab-case | `schemas/index.ts`            |

**统一规则**：所有目录和文件命名统一使用 kebab-case（短横线命名法）。

---

## 📖 详细规范

### 编码规范（coding-standards.md）

包含以下规范：

1. **项目架构** - Monorepo 结构和 web-antd 应用架构
2. **目录结构规范** - 业务模块、API、组件的目录组织
3. **代码组织规范** - Vue 文件顺序、Schemas 结构
4. **命名规范** - 文件、变量、函数、API 的命名规则
5. **CRUD 开发规范** - 代码生成器使用、列表页/表单页规范
6. **组件开发规范** - 全局组件 vs 局部组件
7. **API 开发规范** - API 文件结构、请求客户端使用
8. **代码生成器使用规范** - generate 工具使用流程

👉 查看完整规范：[coding-standards.md](coding-standards.md)

---

## 🔗 相关文档

- [技能索引](../skills/SKILLS.md) - 可用技能列表
- [多平台构建指南](../BUILD_GUIDE.md) - 构建系统使用
- [分支管理规范](../BRANCH_RULES.md) - Git 分支协作规范
- [开发进度](../SKILL_DEVELOPMENT_PROGRESS.md) - 技能开发进度

---

## 💡 使用建议

### 对于 AI

- ✅ **始终遵守**本目录下的所有规则
- ✅ 生成代码时，严格遵循命名规范和目录结构规范
- ✅ 使用 CRUD 技能时，同时遵守编码规范
- ✅ 如发现规范冲突，优先遵循具体规则

### 对于开发者

- 📝 新建功能前，先查看相关规范
- 🔧 使用代码生成器快速搭建，然后按规范优化
- 📋 代码提交前，检查是否符合规范
- 🆕 如发现规范遗漏，及时补充到本目录

---

**最后更新**: 2026-05-20  
**维护者**: AI Assistant  
**反馈**: 如有问题或建议，请提交 Issue 或 PR
