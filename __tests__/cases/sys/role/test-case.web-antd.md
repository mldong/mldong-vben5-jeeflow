# 角色管理 E2E 测试用例 (web-antd)

## 测试环境

- **App**: web-antd
- **路由**: `/sys/role/index`
- **Base URL**: `http://localhost:5666`

---

## 选择器规范

| 场景 | 选择器 |
|------|--------|
| Modal 确认按钮 | `[role="dialog"] button:has-text("确 认")` |
| Modal 取消按钮 | `[role="dialog"] button:has-text("取 消")` |
| 详情弹窗关闭 | `[role="dialog"] button:has-text("×")` |
| 确认弹窗确定 | `[role="alertdialog"] button:has-text("确 定")` |
| 搜索输入框 | `[placeholder="请输入角色名称"]` |
| 表单输入框 | `[role="dialog"] input[placeholder="请输入角色名称"]` |
| 下拉触发按钮 | `button >> text=更多` |
| 下拉菜单项 | `.ant-dropdown >> text=编辑` |

---

## TC01: 新增角色

### 步骤

```bash
# 1. 导航到角色管理页面
browser_navigate: http://localhost:5666/sys/role/index

# 2. 等待页面加载
browser_wait_for: text=角色名称

# 3. 点击新增按钮
browser_click: target=button:has-text("新增")

# 4. 等待新增弹窗
browser_wait_for: role=dialog

# 5. 填写表单
browser_type: target=[role="dialog"] input[placeholder="请输入角色名称"] text=E2E_ROLE_1748340000
browser_type: target=[role="dialog"] input[placeholder="请输入唯一编码"] text=E2E_ROLE_1748340000

# 6. 选择角色类型（点击下拉框）
browser_click: target=[role="dialog"] [role="combobox"]

# 7. 选择第一个选项
browser_wait_for: .ant-select-dropdown
browser_click: target=.ant-select-dropdown >> text=自定义角色

# 8. 输入排序
browser_type: target=[role="dialog"] input[role="spinbutton"] text=100

# 9. 点击确认
browser_click: target=[role="dialog"] button:has-text("确 认")

# 10. 等待保存成功
browser_wait_for: text=保存成功
```

### 验证

```bash
# 11. 搜索刚创建的角色
browser_type: target=[placeholder="请输入角色名称"] text=E2E_ROLE_1748340000
browser_click: target=button:has-text("查 询")

# 12. 验证角色在列表中
browser_snapshot: query=角色列表
```

---

## TC02: 编辑角色

### 步骤

```bash
# 1. 导航到角色管理页面
browser_navigate: http://localhost:5666/sys/role/index

# 2. 等待页面加载
browser_wait_for: text=角色名称

# 3. 搜索角色
browser_type: target=[placeholder="请输入角色名称"] text=E2E_ROLE_1748340000
browser_click: target=button:has-text("查 询")

# 4. 等待搜索结果
browser_wait_for: text=E2E_ROLE_1748340000

# 5. 点击行操作中的下拉菜单触发按钮
browser_click: target=getByRole('row').filter({hasText: 'E2E_ROLE_1748340000'}).getByRole('button').last()

# 6. 点击编辑菜单项
browser_wait_for: .ant-dropdown
browser_click: target=.ant-dropdown >> text=编辑

# 7. 等待编辑弹窗
browser_wait_for: role=dialog

# 8. 清空并修改角色名称
browser_fill_form: target=[role="dialog"] input[placeholder="请输入角色名称"]  text=E2E_ROLE_EDITED_1748340000

# 9. 点击确认
browser_click: target=[role="dialog"] button:has-text("确 认")

# 10. 等待保存成功
browser_wait_for: text=保存成功
```

### 验证

```bash
# 11. 验证角色名称已更新
browser_snapshot: query=角色列表
```

---

## TC03: 查看角色详情

### 步骤

```bash
# 1. 导航到角色管理页面
browser_navigate: http://localhost:5666/sys/role/index

# 2. 等待页面加载
browser_wait_for: text=角色名称

# 3. 搜索角色
browser_type: target=[placeholder="请输入角色名称"] text=E2E_ROLE_EDITED_1748340000
browser_click: target=button:has-text("查 询")

# 4. 等待搜索结果
browser_wait_for: text=E2E_ROLE_EDITED_1748340000

# 5. 点击详情按钮
browser_click: target=getByRole('row').filter({hasText: 'E2E_ROLE_EDITED_1748340000'}).getByRole('button', {name: '详情'})

# 6. 等待详情弹窗
browser_wait_for: role=dialog

# 7. 验证详情内容
browser_snapshot: query=详情弹窗
```

### 验证

```bash
# 8. 关闭详情弹窗（点击×按钮）
browser_press_key: key=Escape
```

---

## TC04: 删除角色（取消）

### 步骤

```bash
# 1. 导航到角色管理页面
browser_navigate: http://localhost:5666/sys/role/index

# 2. 等待页面加载
browser_wait_for: text=角色名称

# 3. 搜索角色
browser_type: target=[placeholder="请输入角色名称"] text=E2E_ROLE_EDITED_1748340000
browser_click: target=button:has-text("查 询")

# 4. 等待搜索结果
browser_wait_for: text=E2E_ROLE_EDITED_1748340000

# 5. 点击行操作中的下拉菜单触发按钮
browser_click: target=getByRole('row').filter({hasText: 'E2E_ROLE_EDITED_1748340000'}).getByRole('button').last()

# 6. 点击删除菜单项
browser_wait_for: .ant-dropdown
browser_click: target=.ant-dropdown >> text=删除

# 7. 等待确认弹窗
browser_wait_for: role=alertdialog

# 8. 点击取消
browser_click: target=[role="alertdialog"] button:has-text("取 消")
```

### 验证

```bash
# 9. 验证角色仍在列表中
browser_snapshot: query=角色列表
```

---

## TC05: 删除角色（确认）

### 步骤

```bash
# 1. 导航到角色管理页面
browser_navigate: http://localhost:5666/sys/role/index

# 2. 等待页面加载
browser_wait_for: text=角色名称

# 3. 搜索角色
browser_type: target=[placeholder="请输入角色名称"] text=E2E_ROLE_EDITED_1748340000
browser_click: target=button:has-text("查 询")

# 4. 等待搜索结果
browser_wait_for: text=E2E_ROLE_EDITED_1748340000

# 5. 点击行操作中的下拉菜单触发按钮
browser_click: target=getByRole('row').filter({hasText: 'E2E_ROLE_EDITED_1748340000'}).getByRole('button').last()

# 6. 点击删除菜单项
browser_wait_for: .ant-dropdown
browser_click: target=.ant-dropdown >> text=删除

# 7. 等待确认弹窗
browser_wait_for: role=alertdialog

# 8. 点击确定
browser_click: target=[role="alertdialog"] button:has-text("确 定")

# 9. 等待删除成功
browser_wait_for: text=删除成功
```

### 验证

```bash
# 10. 验证角色已从列表消失
browser_snapshot: query=角色列表
```

---

## 关键选择器参考

### 表格行操作按钮定位

```javascript
// 详情按钮（直接显示）
getByRole('row').filter({hasText: '角色名称'}).getByRole('button', {name: '详情'})

// 下拉菜单触发（最后一个按钮）
getByRole('row').filter({hasText: '角色名称'}).getByRole('button').last()

// 下拉菜单项
.ant-dropdown >> text=编辑
.ant-dropdown >> text=删除
```

### 表单输入框定位

```javascript
// 角色名称
[role="dialog"] input[placeholder="请输入角色名称"]

// 唯一编码
[role="dialog"] input[placeholder="请输入唯一编码"]

// 排序
[role="dialog"] input[role="spinbutton"]
```

### 下拉选择

```javascript
// 角色类型下拉框
[role="dialog"] [role="combobox"]

// 选择选项
.ant-select-dropdown >> text=自定义角色
```
