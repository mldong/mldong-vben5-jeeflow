---
trigger: glob
glob: apps/web-antd/src/views/**/*.vue
---

# 页面开发规范

普通 CRUD 使用“真实接口契约 + 仓内源码范例 + AI 直接编写”流程，不以导入后端数据模型或执行代码生成器为前提。

## 读取入口

路径均相对仓库根目录。完整流程读取 `.qoder/skills/crud/SKILL.md`，组件细节按需读取 vben5-form、vben5-grid、vben5-modal-drawer、vben5-route 技能；工具未注册时直接读取对应文件。

| 页面     | 源码范例                                            |
| -------- | --------------------------------------------------- |
| 列表     | `apps/web-antd/src/views/sys/post/index.vue`        |
| 表单     | `apps/web-antd/src/views/sys/post/form.vue`         |
| 详情     | `apps/web-antd/src/views/sys/post/detail.vue`       |
| 本地配置 | `apps/web-antd/src/views/sys/post/schemas/index.ts` |
| API      | `apps/web-antd/src/api/sys/post.ts`                 |
| 路由     | `apps/web-antd/src/router/routes/modules/sys.ts`    |

不另抄一份完整页面骨架；每次以当前源码及目标业务契约为准，避免范例副本与组件实现分叉。

## 列表

- 使用 Page 和 useVbenVxeGrid，搜索通过 Grid 的 formOptions 接入。
- useVbenForm 从 `#/adapter/form` 导入，useVbenVxeGrid 从 `#/adapter/vxe-table` 导入。
- 按真实 API 填分页与搜索参数；常规范例为 pageNum / pageSize，响应为 rows / recordCount。
- 工具栏使用 Grid 的 toolbar-actions 插槽；工具栏与行操作使用 TableAction，保留真实权限校验，不以 admin 或 ignoreAccess 兜底。
- 删除先确认，批量删除只提交选中项，按现有 gridRefreshRemove 刷新末页。

## 表单与详情

- 使用 useVbenModal / useVbenDrawer，通过 setData / open / defineExpose 通信。
- 表单禁点遮罩关闭；每次打开先 resetForm，再加载详情或新增默认值。
- 详情加载失败不可提交残缺编辑值，保存失败保留输入并恢复操作状态。
- 新增成功 reload、编辑成功 query，按原有约定关闭表单。
- 详情使用现有只读转换工具，切换记录时清理可选字段的旧值。

## 数据与路由

- 本地 schemas 直接声明表格、搜索、表单配置，不要求 dev/schema 记录存在。
- 字段类型、必填、字典编码、关联接口和权限码必须有契约依据，不根据名称猜测。
- 沿用当前国际化方案；范例的业务语言键、权限及字段不直接复制到新模块。
- 路由配置与后端菜单同步分开核验；写后端菜单前确认环境和授权。
- 动态表单 / 设计器保留原机制，不因普通 CRUD 改造删除动态元数据能力。

## 验证

执行相关类型 / 静态检查，启动 dev server 并在浏览器验证增删改查、搜索分页、必填校验、失败恢复、编辑后新增不串值和已有页面回归；UI 保存后回读真实 API，不能只靠页面截图或 mock 宣称联调通过。
