---
name: schemas-optimization
description: 根据真实字段契约优化本地 Vben5 表格、搜索与表单配置，核对字典、关联选择、日期格式和组件用法。调整 schemas/index.ts、优化已有 CRUD 页面或统一组件配置时使用，不要求先运行代码生成器或维护后端数据模型。
---

# 本地 Schemas 优化

直接优化前端 TypeScript 配置，保留已有业务行为。新建完整模块先读取 `.qoder/skills/crud/SKILL.md`；本技能中的路径均相对仓库根目录。

## 先核实字段契约

1. 阅读目标 API、当前页面、本地 schemas，以及用户指定的后端 DTO / 接口文档。
2. 核对类型、可空性、默认值、必填、可编辑范围，已有字典编码与选项值类型。
3. 核对搜索白名单、操作符、关联接口参数与回显字段；缺少依据时询问，不发明接口或业务规则。
4. 阅读 `.qoder/skills/vben5-form/SKILL.md` 和 `.qoder/skills/vben5-grid/SKILL.md` 中相关组件用法。

字段名只用于找到候选证据：名字包含 status 不代表一定存在字典，is 开头不代表一定使用 yes_no，Amount 不代表可以安全地用浮点数。后端只读、软删除和审计字段不因命名匹配被加入可编辑表单。

## 组件类型对照表

按已确认的数据契约选择组件，不按命名自动替换。注册名与 props 以当前源码为准。

| 组件                                              | 使用前核实                                        |
| ------------------------------------------------- | ------------------------------------------------- |
| Input / Textarea / InputPassword                  | 文本长度、敏感字段及显示方式                      |
| InputNumber                                       | 数值类型、精度、范围；长整型 ID 不转 Number       |
| Select / RadioGroup / CheckboxGroup / Switch      | 已明确的选项值、值类型及单选 / 多选形态           |
| ApiDict                                           | 真实 code、选项值类型和 renderType                |
| ApiSelect / ApiTreeSelect / ApiCascader           | 真实接口、入参、labelField / valueField、回显方式 |
| ApiRadioGroup / ApiCheckboxGroup / ApiSelectTable | 远程选项接口及组件实际支持的属性                  |
| DatePicker / RangePicker                          | 接口日期格式、时区和范围查询载荷                  |
| Upload / Editor / EditTable / UserSelect          | 当前组件注册、数据格式、保存和详情展示约定        |
| Divider / IconPicker / TableLink                  | 当前表单适配器或表格 renderer 的支持面            |

组件实现入口：`apps/web-antd/src/adapter/form.ts`、`apps/web-antd/src/adapter/component/`、`apps/web-antd/src/adapter/vxe-table.ts`、`apps/web-antd/src/components/form/`。先检查路径内实际导出，再使用；不要把组件的数据模型 ext 格式直接塞进本地 componentProps。

## 表格列

- 保留业务所需列；主键可不展示，但不可从记录或提交链中删除。
- 已证实的字典使用 `cellRender: { name: 'ApiDict', props: { code } }`；普通字段不强制改成字典。
- 日期列先核对当前表格 renderer 注册与实际渲染效果，不因表单支持 DatePicker 就假定表格支持同名 renderer；核对显示格式与接口原值，不改坏真实值。
- 操作列使用 ACTION 插槽和 TableAction，沿用已确认权限码。
- 宽度根据内容和操作按钮实际渲染验证，不按固定字段数限制页面。

普通范例：`apps/web-antd/src/views/sys/post/schemas/index.ts`；字典列范例：`apps/web-antd/src/views/sys/role/schemas/index.ts`。

## 搜索表单

- 搜索字段必须落在目标接口支持面内；普通 CRUD 的 m\_ 参数不是所有接口的通用能力。
- 单选 / 多选取决于业务需求和接口载荷，不按“yes_no 单选、其他字典多选”统一改写。
- LIKE / EQ / IN 与日期范围操作符逐项核实；不默认生成 m*BETWEEN*，也不把未支持的 BT 强塞给后端。
- 清空、重置后实际检查请求载荷与列表结果，避免只是控件清空而条件仍生效。
- 将 searchFormSchemas 传给同一个 useVbenVxeGrid 的 formOptions，保持分页与搜索联动。

## 表单与详情

- useVbenForm 从 `#/adapter/form` 导入。
- 校验、默认值、禁用和显示条件依据接口及业务规则；不从数据库可空性单独推导全部交互。
- ApiDict 的 code 从现有字典或契约获取，不拼接“表名\_字段名”。关联组件的 params 和回显字段同样不得猜测。
- 日期序列化、数字 / 字符串选项值、数组字段与真实接口保持一致。
- 编辑与新增使用同一弹窗时，先 resetForm，再回填；可选字段缺失不能留下上条记录的值。
- 详情读取当前的 vbenFormToDetailForm / updateDetailFormTheme 用法，每次打开清理上次值。
- 只在接口支持时处理 ext.i18n，不把范例里的数据国际化字段铺到所有业务表。

真实生命周期范例：`apps/web-antd/src/views/sys/post/form.vue` 和 `apps/web-antd/src/views/sys/post/detail.vue`；转换工具在 `apps/web-antd/src/util/tool.ts`。

## 动态数据模型的独立边界

本地 schemas 是组件配置，不等同于后端 dev/schema。只有任务明确涉及动态表单、数据模型组件注册或可视化设计器时，才读取 `.qoder/rules/schema-data-model.md`、`.qoder/skills/add-schema-component/SKILL.md` 和 `.qoder/skills/sync-form-designer/SKILL.md`。

### 组件序号区间约定

序号与配置文件以 `apps/web-antd/src/views/dev/schema-field/data/` 的现有文件和组件注册技能为准；新增组件先核对占用，不在本技能另维护一张会漂移的编号表。普通 CRUD 调整无需增加数据模型组件定义。

## 验证

运行相关静态检查，并在浏览器验证列表显示、搜索与重置、新增默认值、必填校验、编辑回填、保存后的接口回读及详情。

至少覆盖编辑后再新增、两条可选字段不同的详情、保存失败恢复操作、原有页面回归。区分生成代码验证与真实接口联调，未做的场景明确报告。
