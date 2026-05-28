# 部门管理测试用例（web-antd）

## 基于

`test-case.md` | 生成时间: 2024-05-27

---

## MCP 测试命令

```bash
# 登录
browser_navigate: http://localhost:5666/auth/login
browser_type: target=input[name="userName"] text=admin
browser_type: target=input[name="password"] text=123456
browser_click: target=text=登录

# TC01: 新增部门
browser_navigate: http://localhost:5666/sys/dept/index
browser_click: target=text=新增
browser_type: target=[role="dialog"] input[name="name"] text=E2E_DEPT_{timestamp}
browser_type: target=[role="dialog"] input[name="code"] text=E2E_DEPT_{timestamp}
browser_type: target=[role="dialog"] input[name="sort"] text=100
browser_click: target=button:has-text("确 认")

# TC06: 添加下级部门（先展开父节点，再点击更多）
browser_click: target=table tbody tr:first-child .vxe-table-icon-caret-right
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_evaluate: function=() => { const items = document.querySelectorAll('.ant-dropdown-menu-item'); for(const item of items) { if(item.textContent?.includes('添加下级')) { item.click(); return 'clicked'; } } return 'not found'; }
browser_type: target=[role="dialog"] input[name="name"] text=E2E_DEPT_CHILD_{timestamp}
browser_type: target=[role="dialog"] input[name="code"] text=E2E_DEPT_CHILD_{timestamp}
browser_type: target=[role="dialog"] input[name="sort"] text=100
browser_click: target=button:has-text("确 认")

# TC09: 展开/折叠
browser_click: target=text=展开
browser_click: target=text=折叠

# TC04: 删除（取消）
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_evaluate: function=() => { const items = document.querySelectorAll('.ant-dropdown-menu-item'); for(const item of items) { if(item.textContent?.includes('删除')) { item.click(); return 'clicked'; } } return 'not found'; }
browser_click: target=text=取 消

# TC05: 删除（确认）
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_evaluate: function=() => { const items = document.querySelectorAll('.ant-dropdown-menu-item'); for(const item of items) { if(item.textContent?.includes('删除')) { item.click(); return 'clicked'; } } return 'not found'; }
browser_click: target=text=确 认
```

**注意：** TC07/TC08（上移/下移）需要分配 `sys:dept:updateSort` 权限才能显示按钮。

---

## 选择器参考

### 通用选择器（Vben 框架）

详见 `__tests__/selectors/antd.ts`

| 场景 | 选择器 |
|------|--------|
| Vben Modal 弹窗 | `[role="dialog"]` |
| 表单输入框 | `[role="dialog"] input[name="{field}"]` |
| 新增按钮 | `button:has-text("新增")` |
| 展开/折叠按钮 | `button:has-text("展开")` / `button:has-text("折叠")` |
| 树形展开图标 | `.vxe-table-icon-caret-right` |
| 树形折叠图标 | `.vxe-table-icon-caret-down` |
| 确认按钮 | `button:has-text("确 认")`（注意空格） |
| 取消按钮 | `button:has-text("取 消")` |

### ant-design-vue 专属选择器

| 场景 | 选择器 |
|------|--------|
| 下拉菜单容器 | `.ant-dropdown` |
| 下拉菜单项 | `.ant-dropdown-menu-item` |
| 图标按钮 | `.ant-btn-icon-only` |

| 权限标识 | 功能 |
|----------|------|
| `sys:dept:detail` | 查看详情 |
| `sys:dept:save` | 新增/添加下级 |
| `sys:dept:update` | 编辑 |
| `sys:dept:updateSort` | 上移/下移 |
| `sys:dept:remove` | 删除 |

---

## UserSelect 组件测试命令

```bash
# TC10/TC11: 分管领导/部门负责人默认部门勾选
# 1. 导航到部门管理并编辑部门
browser_navigate: http://localhost:5666/sys/dept/index
browser_click: target=table tbody tr:first-child .vxe-table-icon-caret-right  # 展开树
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_evaluate: function=() => { const items = document.querySelectorAll('.ant-dropdown-menu-item'); for(const item of items) { if(item.textContent?.includes('编辑')) { item.click(); return 'clicked'; } } return 'not found'; }

# 2. 点击分管领导输入框打开 UserSelect 抽屉
browser_click: target=[role="dialog"] input[placeholder="请选择分管领导"]

# 3. 验证部门树默认勾选（通过 DOM 检查）
browser_snapshot: 
# 验证：
# - 左侧部门树宽度为 260px
# - 当前部门及上级部门的 checkbox 已勾选（.ant-tree-checkbox-checked）

# 4. 检查控制台无 Tree warning
browser_console_messages: 

# TC12: 新增部门时默认父部门勾选
browser_click: target=text=添加下级
browser_click: target=[role="dialog"] input[placeholder="请选择分管领导"]
browser_snapshot: 
# 验证：父部门及其上级部门已默认勾选
```
