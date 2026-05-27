# 用户管理 E2E 测试用例（web-antd）

## 基于

`test-case.md` | 生成时间: 2024-05-27

---

## TC01: 新增用户

**前置条件：** 已登录 admin

**步骤：**
1. 导航到 `/sys/user/index`
2. 点击"新增"按钮
3. 填写表单：
   - 用户名：`E2E_USER_{timestamp}`
   - 姓名：`E2E测试用户_{timestamp}`
   - 密码：`123456`
   - 确认密码：`123456`
   - 手机号码：`13800138001`
   - 所属部门：选择部门
   - 所属岗位：选择岗位
   - 所属角色：选择角色
4. 点击"确认"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_snapshot
browser_click: target=button:has-text("新增")
browser_snapshot
# 等待表单弹窗
browser_type: target=[role="dialog"] input[name="userName"] text=E2E_USER_{timestamp}
browser_type: target=[role="dialog"] input[name="realName"] text=E2E测试用户_{timestamp}
browser_type: target=[role="dialog"] input[name="password"] text=123456
browser_type: target=[role="dialog"] input[name="confirmPassword"] text=123456
browser_type: target=[role="dialog"] input[name="mobilePhone"] text=13800138001
# 选择部门（使用下拉选择器）
# 选择岗位（使用下拉选择器）
# 选择角色（使用复选框组）
browser_click: target=[role="dialog"] button:has-text("确 认")
browser_snapshot
```

---

## TC02: 编辑用户

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击"编辑"按钮
5. 修改姓名为：`E2E测试用户_已编辑_{timestamp}`
6. 点击"确认"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '编辑'})
browser_snapshot
browser_type: target=[role="dialog"] input[name="realName"] text=E2E测试用户_已编辑_{timestamp}
browser_click: target=[role="dialog"] button:has-text("确 认")
browser_snapshot
```

---

## TC03: 查看详情

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击"详情"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '详情'})
browser_snapshot
```

---

## TC04: 搜索用户名

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
```

---

## TC05: 搜索姓名

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**姓名**搜索框输入 `E2E测试用户_{TC01的timestamp}`
3. 点击"查询"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入姓名"] text=E2E测试用户_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
```

---

## TC06: 搜索手机号码

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**手机号码**搜索框输入 `13800138001`
3. 点击"查询"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入手机号码"] text=13800138001
browser_click: target=button:has-text("查 询")
browser_snapshot
```

---

## TC07: 授权角色

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击操作列下拉菜单
5. 点击"授权角色"按钮
6. 勾选角色
7. 点击"确认"按钮

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '详情'})
browser_snapshot
```

---

## TC08: 重置密码

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击操作列下拉菜单
5. 点击"重置密码"按钮
6. 在确认弹窗中点击"确认"

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
# 点击操作列下拉按钮（更多按钮）
browser_hover: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '详情'})
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '重置密码'})
browser_snapshot
```

---

## TC09: 锁定用户

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击操作列下拉菜单
5. 点击"锁定用户"按钮
6. 在确认弹窗中点击"确认"

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
browser_hover: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '详情'})
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '锁定用户'})
browser_snapshot
```

---

## TC10: 取消锁定

**前置条件：** TC09 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击操作列下拉菜单
5. 点击"取消锁定"按钮
6. 在确认弹窗中点击"确认"

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
browser_hover: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '详情'})
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '取消锁定'})
browser_snapshot
```

---

## TC11: 删除用户（行内）

**前置条件：** TC01 已执行

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 找到目标行，点击操作列下拉菜单
5. 点击"删除"按钮
6. 在确认弹窗中点击"确认"

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
browser_hover: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '详情'})
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).getByRole('button', {name: '删除'})
browser_snapshot
# 确认删除
browser_click: target=getByRole('alertdialog').getByRole('button', {name: '确 认'})
browser_snapshot
```

---

## TC12: 批量删除用户

**前置条件：** TC01 已执行（需重新创建）

**步骤：**
1. 导航到 `/sys/user/index`
2. 在**用户名**搜索框输入 `E2E_USER_{TC01的timestamp}`
3. 点击"查询"按钮
4. 勾选该行复选框
5. 点击"批量操作"下拉菜单
6. 点击"删除"
7. 在确认弹窗中点击"确认"

**MCP 命令：**
```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=[role="textbox" and @placeholder="请输入用户名"] text=E2E_USER_{TC01的timestamp}
browser_click: target=button:has-text("查 询")
browser_snapshot
# 勾选行checkbox
browser_click: target=getByRole('row').filter({hasText: 'E2E_USER_{TC01的timestamp}'}).locator('.vxe-cell--checkbox')
browser_snapshot
browser_click: target=button:has-text("批量操作")
browser_snapshot
browser_click: target=.ant-dropdown-menu-item:has-text("删除")
browser_snapshot
browser_click: target=getByRole('alertdialog').getByRole('button', {name: '确 认'})
browser_snapshot
```

---

## 选择器参考

详见 `__tests__/selectors/antd.ts`

| 场景 | 选择器 |
|------|--------|
| Vben Modal 弹窗 | `[role="dialog"]` |
| 表单输入框 | `[role="dialog"] input[name="{field}"]` |
| 搜索输入框 | `[role="textbox" and @placeholder="请输入{字段名}"]` |
| 新增按钮 | `button:has-text("新增")` |
| 查询按钮 | `button:has-text("查 询")` |
| 确认按钮 | `button:has-text("确 认")`（注意空格） |
| 取消按钮 | `button:has-text("取 消")` |
| Vxe Table checkbox | `getByRole('row').filter({hasText: 'xxx'}).locator('.vxe-cell--checkbox')` |
| 批量操作下拉 | `button:has-text("批量操作")` |
| 行内操作下拉 | Hover 后显示按钮 |
