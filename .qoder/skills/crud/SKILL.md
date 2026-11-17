---
name: crud
description: 根据真实接口契约和仓内 CRUD 源码范例，由 AI 直接编写符合 mldong-vben5 规范的列表、表单、详情、API 和路由权限配置。创建或修改增删改查页面、生成业务模块、参考模板开发时使用；默认不运行旧生成器、不要求导入或维护后端数据模型。
---

# CRUD 开发

以业务需求决定页面内容，以后端接口决定数据契约，以仓内可运行源码决定组件用法。直接编辑 Vue / TypeScript，不先填一份中间 JSON，也不调用 `generate/main.mjs`。

## 1. 明确输入与边界

先查当前模块、现有 API 和用户指定的后端源码或接口文档，确认：

- 模块路径、页面名称、需要的操作，以及普通列表 / 树形 / 主从形态。
- 请求方法与地址，分页参数与响应，详情主键，新增 / 编辑载荷，删除参数。
- 字段类型、必填、默认值、可编辑范围，搜索条件和操作符。
- 字典编码、选项值类型、关联数据接口与回显字段，菜单及按钮权限码。

后端源码不在当前仓时，使用用户提供的接口文档或现有已验证 API；只有数据库表名或 DDL 时，不把数据库字段当作完整的页面和 API 契约。缺少影响实现的契约就明确列出并询问，不编造接口、字典或权限，不要求用户去导入数据模型。

普通布局和组件组合可由 AI 参考范例决定；业务权限、状态值、搜索支持面和字段是否可修改不能靠名称推断。已有模块只修改需求涉及的部分，不整页覆盖重生成。

## 2. 读取源码范例

以下路径均相对**仓库根目录**，不是相对技能所在目录；导出到其他编辑器后仍按仓库根解析。先阅读对应文件，不凭记忆重写框架 API。

### 普通 CRUD：职位管理

| 参考文件                                            | 读取内容                                                 |
| --------------------------------------------------- | -------------------------------------------------------- |
| `apps/web-antd/src/api/sys/post.ts`                 | requestClient 与 page/save/update/remove/detail 五类接口 |
| `apps/web-antd/src/views/sys/post/index.vue`        | 搜索、分页、工具栏、行操作、批量删除与刷新               |
| `apps/web-antd/src/views/sys/post/form.vue`         | 新增 / 编辑、resetForm、详情回填、校验及加载状态恢复     |
| `apps/web-antd/src/views/sys/post/detail.vue`       | vbenFormToDetailForm 与详情只读展示                      |
| `apps/web-antd/src/views/sys/post/schemas/index.ts` | 本地 gridSchemas、searchFormSchemas、formSchamas         |
| `apps/web-antd/src/router/routes/modules/sys.ts`    | 路由及 meta.component / perms / btns                     |

只提取本次需要的骨架，不复制职位业务权限、字典编码、语言键、注释中的上传实验或不相关字段。范例不是逐字复制模板：现有详情页未在打开时 resetForm，且从公共包导入 useVbenForm；新模块按下文使用应用适配器并补齐重置与加载失败处理。`formSchamas` 是范例现有导出名；复用时保持导入一致，新模块内部统一命名即可。

### 其他形态：按需读取

- 树形：`apps/web-antd/src/views/sys/dept/`，先核实树接口、parentId、子级删除的真实语义，不机械套分页列表。
- 主从：`apps/web-antd/src/views/sys/dict/` 与 `apps/web-antd/src/views/sys/dict-item/`，核实父级 ID 的传递和过滤。
- 多应用与授权：`apps/web-antd/src/views/sys/role/`，只在需求包含对应功能时读取。
- 动态表单 / 工作流：使用当前分支相应技能，不把普通 CRUD 自动改成动态元数据页面。

组件细节按需读取 `.qoder/skills/vben5-form/SKILL.md`、`.qoder/skills/vben5-grid/SKILL.md`、`.qoder/skills/vben5-modal-drawer/SKILL.md`、`.qoder/skills/vben5-route/SKILL.md`；已有本地配置的调整可参考 `.qoder/skills/schemas-optimization/SKILL.md`。技能未注册为可调用工具时直接读取文件，不假定技能名称已安装。

## 3. 编写模块

沿用 `apps/web-antd/src/` 的目录组织：

```text
api/{module}/{entity}.ts
views/{module}/{entity}/index.vue
views/{module}/{entity}/form.vue
views/{module}/{entity}/detail.vue
views/{module}/{entity}/schemas/index.ts
router/routes/modules/{module}.ts
```

只创建需求需要的文件；现有列表有入口包装或 Tab 时沿用其 index.vue / list.vue 分工，不为了凑结构拆分。页面文案使用现有国际化方案，新增键同步当前支持的语言，不能残留范例的职位文案。

### API 与本地配置

- 复用 `#/api/request` 的 requestClient；响应已解包，不重复读取 data.data，不绕过统一鉴权和错误处理。
- 常规分页范例使用 pageNum / pageSize，响应使用 rows / recordCount；目标接口不同时以已核实契约为准。
- 删除范例传 `{ ids }`，包括单条删除；不要未经核对改成 `{ id }`。
- 直接声明本地表格列、搜索字段、表单 schema；这是前端组件配置，不是后端 dev/schema 数据模型。
- 字典仍可使用 ApiDict，关联选择仍可请求后端；取消的是开发时对数据模型的强制依赖，不是取消业务 API。
- 搜索字段的 `m_LIKE_` / `m_EQ_` / `m_IN_` / 日期范围参数必须由目标接口支持；不根据组件类型自动补操作符或拼字典编码。

### 列表

- 使用 `Page`、`useVbenVxeGrid`，把搜索交给同一个 Grid 的 formOptions，不额外渲染一套未联动的搜索表单。
- useVbenForm 从 `#/adapter/form` 导入；useVbenVxeGrid 从 `#/adapter/vxe-table` 导入。
- 新页面工具栏使用 Grid 的 `toolbar-actions` 插槽，不单独照抄 `toolbar-buttons`；当前包装组件根据 toolbar-actions / toolbar-tools / 标题判断是否展示工具栏，少了识别入口会整条隐藏。
- 工具栏与行操作使用 TableAction，权限与真实后端保持一致；不要为了显示按钮增加 admin、ignoreAccess 或放宽权限。
- 删除先确认；批量操作无选择时不可提交；删完使用现有 gridRefreshRemove 处理末页与选中状态。
- 列表默认不展示主键，但编辑、删除、详情仍保留原始主键及其类型；不把长整型 ID 转成 Number。

### 表单与详情

- 使用 useVbenModal / useVbenDrawer，沿用 setData / open / defineExpose 的父子通信。
- 表单关闭遮罩点击退出，防止误触丢失输入；具体属性按 Modal / Drawer 技能与实现核实。
- 每次打开先重置表单，再按新增默认值或详情回填；setValues 是合并语义，不能靠缺字段清掉上次值。
- 有 ext 的接口按契约保留 ext；只在支持数据国际化的模块处理 ext.i18n，不给所有业务模块添加它。
- 校验通过才保存；详情加载失败不允许提交残缺的编辑数据，保存失败保留输入且恢复按钮状态。
- 新增成功 reload，编辑成功 query，关闭表单；与现有页面刷新约定保持一致。
- 详情只读，每次打开也清理上一次值，避免可选字段缺失时串值。

### 路由与权限

按现有路由模式配置组件、meta.component、perms 和 btns，区分前端注册路由与后端菜单可见性。复用现有菜单同步流程；同步会写后端，执行前确认目标环境与授权，不直接改共享权限表。权限缺口不能用移除前端校验来掩盖。

## 4. 验证后交付

先读取当前 package.json 的脚本，执行相关类型检查 / lint；历史错误与本次新增错误分开取证，不把既有红灯写成全绿。

启动当前分支的 dev server，核对实际 API 目标，在浏览器操作生成页面；仅编译通过或仅 curl API 不算页面验收。只使用自己新建且名称唯一的测试记录，结束清理，不操作现有业务记录。

| 场景       | 检查                                                                            |
| ---------- | ------------------------------------------------------------------------------- |
| 正向       | 搜索分页、新增、编辑、详情、确认删除、批量删除；UI 提交后直接回读接口确认存储值 |
| 负向       | 必填校验不发请求、保存失败可继续操作、取消删除不发请求；按实际权限验证按钮行为  |
| 回归       | 编辑后再新增不串值、详情切换不串值、删除末页后正常刷新；既有参考页面仍可使用    |
| 元数据独立 | 新页面的代码和请求不依赖 dev/schema/getByTableName；字典及普通业务请求仍正常    |

未执行的场景明确标注，不用 mock 结果冒充真实接口验证。交付列出修改文件、契约来源、实际测试与未决项。

## 旧生成器与动态元数据

`generate/` 保留为用户显式选择的旧生成工具，不是本技能的前置或失败后的兜底。只有用户明确要求按后端数据模型生成时，才读取 `generate/main.mjs`、`generate/config/default.json` 和 `.qoder/skills/crud/metadata-config.md`，现核配置、目标及覆盖范围后执行。

数据模型管理、可视化设计器和动态表单继续使用原有机制；不要为普通 CRUD 开发删除其 store、接口、组件或后端能力。
