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
| 8 | [testing.md](testing.md) | E2E 测试用例规范 | `__tests__/**/*.{md,ts}` |

### 🔵 AI 决策触发（model_decision）

| # | 规则文件 | 说明 | 适用场景 |
| --- | --- | --- | --- |
| 8 | [extension-patterns/README.md](extension-patterns/README.md) | 7 种扩展功能开发模式 | 复杂业务场景 |
| 9 | [schema-data-model.md](schema-data-model.md) | 数据模型三层数据结构与 ext 配置规范 | Schema 配置、表单/表格动态生成 |

---

## 🎯 技能优先级映射

> **⚠️ AI 必读**：处理以下场景时，必须先调用 Skill 工具加载对应技能，再进行开发

### 自动识别机制

AI 在**分析开发任务时**，应自动识别需要的组件类型，并加载对应技能：

| 任务分析              | 自动识别         | 加载技能           |
| --------------------- | ---------------- | ------------------ |
| 任务包含列表/表格     | 需要 Grid 组件   | vben5-grid         |
| 任务包含表单/输入     | 需要 Form 组件   | vben5-form         |
| 任务包含新增/编辑弹窗 | 需要 Modal 组件  | vben5-modal-drawer |
| 任务包含侧边面板      | 需要 Drawer 组件 | vben5-modal-drawer |
| 任务涉及菜单/权限     | 需要路由配置     | vben5-route        |
| 任务涉及 CRUD         | 读取契约与源码范例 | crud               |

### 技能映射表

| 场景类型 | 优先查看技能 | 触发关键词 |
| --- | --- | --- |
| **表单开发** | vben5-form | useVbenForm、表单验证、表单联动、表单布局 |
| **表格开发** | vben5-grid | useVbenVxeGrid、表格配置、搜索表单、分页排序 |
| **路由配置** | vben5-route | 路由、菜单、权限、perms、btns、前端路由 |
| **弹窗开发** | vben5-modal-drawer | useVbenModal、Modal、弹窗 |
| **抽屉开发** | vben5-modal-drawer | useVbenDrawer、Drawer、抽屉 |
| **CRUD生成** | crud | 代码生成、CRUD、生成列表页/表单页 |
| **Schema优化** | schemas-optimization | schemas配置、表单字段、表格列 |
| **组件类型扩展** | add-schema-component | 新增组件类型、ext配置 |
| **设计器同步** | sync-form-designer | form-designer、设计器 |

### 开发流程（AI 必执行）

```
1. 分析任务
   ├─ 识别需要的组件类型（表单/表格/弹窗/抽屉/路由）
   └─ 识别需要的技能（CRUD/Schema优化/扩展模式）

2. 加载技能
   └─ 调用 Skill 工具加载对应技能文档

3. 执行开发
   └─ 按照技能文档 + 规则进行开发

4. 复杂场景
   └─ 同时加载多个技能（如：Modal + Form）
```

### 优先级规则

1. **必须先看技能**：动手开发前，先调用 `Skill` 工具加载对应技能
2. **技能 + 规则结合**：技能文档 + rules 中的基础规范一起使用
3. **技能优先于示例**：如果技能与规则中的代码示例冲突，以技能为准
4. **复杂场景多技能**：复杂场景可组合多个技能（如：Modal + Form）

### 使用示例

```
用户：帮我配置一个表单验证
AI：
1. 先调用 Skill('vben5-form') 加载表单技能
2. 按照技能文档中的验证规则进行配置
3. 结合 rules 中的 naming-conventions 命名
```

| #   | 规则文件        | 说明                            | 状态      |
| --- | --------------- | ------------------------------- | --------- |
| 3   | architecture.md | 架构规范（路由、状态管理、API） | 🔄 待定义 |
| 4   | git-commit.md   | Git 提交规范                    | 🔄 待定义 |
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
5. **CRUD 开发规范** - 真实接口契约、源码范例、列表页/表单页规范
6. **组件开发规范** - 全局组件 vs 局部组件
7. **API 开发规范** - API 文件结构、请求客户端使用
8. **生成方式** - AI 直接编写；旧 generate 工具仅在用户明确选择时使用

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
- 依据真实接口契约读取 CRUD 源码范例，由 AI 直接编写并验证；不把后端元数据维护作为普通页面开发前提
- 📋 代码提交前，检查是否符合规范
- 🆕 如发现规范遗漏，及时补充到本目录

---

**最后更新**: 2026-05-20  
**维护者**: AI Assistant  
**反馈**: 如有问题或建议，请提交 Issue 或 PR
