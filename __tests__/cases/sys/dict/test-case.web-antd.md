# 数据字典管理 - web-antd 专属用例

## 选择器定义

```typescript
// Modal 选择器
modal.container = '[role="dialog"]'
modal.confirm = 'button:has-text("确 认")'
modal.cancel = 'button:has-text("取 消")'

// Drawer 选择器
drawer.container = '.ant-drawer'
drawer.confirm = '.ant-drawer button:has-text("确 认")'
drawer.cancel = '.ant-drawer button:has-text("取 消")'

// 表单字段（使用 placeholder 定位）
form.input = (placeholder) => `[role="dialog"] input[placeholder="${placeholder}"]`
form.textarea = (placeholder) => `[role="dialog"] textarea[placeholder="${placeholder}"]`

// 搜索表单
search.input = (placeholder) => `input[placeholder="${placeholder}"]`

// 下拉选择
dropdown.trigger = '[role="combobox"]'
dropdown.panel = '.ant-select-dropdown'
dropdown.option = (text) => `.ant-select-dropdown >> text=${text}`

// 表格操作
table.addButton = 'button:has-text("新增")'
table.searchButton = 'button:has-text("搜 索")'
table.resetButton = 'button:has-text("重 置")'
table.rowAction = (text, btn) => `.ant-table-row:has-text("${text}") button:has-text("${btn}")`
table.rowActionDropdown = (text, btn) => `.ant-table-row:has-text("${text}") .ant-btn-sm:has-text("更多")`

// 确认弹窗
confirm.ok = '[role="alertdialog"] button:has-text("确 定")'
confirm.cancel = '[role="alertdialog"] button:has-text("取 消")'
```

---

## TC01: 新增数据字典

```bash
# 1. 导航到字典管理页面
browser_navigate: url=http://localhost:5666/sys/dict/index

# 2. 等待页面加载
browser_snapshot: 

# 3. 点击新增按钮
browser_click: target=button:has-text("新增")

# 4. 等待弹窗打开
browser_snapshot: 

# 5. 填写表单 - 字典名称
browser_type: target=[role="dialog"] input[placeholder="请输入字典名称"] text=E2E_DICT_{timestamp}

# 6. 填写表单 - 唯一编码
browser_type: target=[role="dialog"] input[placeholder="请输入唯一编码"] text=E2E_DICT_{timestamp}

# 7. 点击确认按钮（注意空格）
browser_click: target=[role="dialog"] button:has-text("确 认")

# 8. 等待操作完成
browser_snapshot: 
```

**验证点：**
- ✅ 显示"保存成功"提示
- ✅ 新字典出现在列表中

**预期时间戳：** `E2E_DICT_1748334600`

---

## TC02: 编辑数据字典

```bash
# 1. 导航到字典管理页面
browser_navigate: url=http://localhost:5666/sys/dict/index

# 2. 在字典名称搜索框输入
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_{TC01的timestamp}

# 3. 点击查询按钮
browser_click: target=button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击编辑按钮（下拉菜单）
browser_click: target=.ant-table-row:has-text("E2E_DICT_{TC01的timestamp}") .ant-btn-sm:has-text("更多")
browser_click: target=.ant-dropdown >> text=编辑

# 6. 等待弹窗打开
browser_snapshot: 

# 7. 清空并填写新的字典名称
browser_click: target=[role="dialog"] input[placeholder="请输入字典名称"]
browser_press_key: target=[role="dialog"] input[placeholder="请输入字典名称"] key=Ctrl+a
browser_type: target=[role="dialog"] input[placeholder="请输入字典名称"] text=E2E_DICT_EDITED_{timestamp}

# 8. 点击确认按钮
browser_click: target=[role="dialog"] button:has-text("确 认")

# 9. 等待操作完成
browser_snapshot: 
```

**验证点：**
- ✅ 显示"保存成功"提示
- ✅ 字典名称已更新为 `E2E_DICT_EDITED_{timestamp}`

---

## TC03: 查看字典详情

```bash
# 1. 导航到字典管理页面
browser_navigate: url=http://localhost:5666/sys/dict/index

# 2. 在字典名称搜索框输入
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_EDITED_{TC02的timestamp}

# 3. 点击查询按钮
browser_click: target=button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击详情按钮
browser_click: target=.ant-table-row:has-text("E2E_DICT_EDITED_{TC02的timestamp}") button:has-text("详情")

# 6. 等待弹窗打开
browser_snapshot: 

# 7. 验证详情内容
```

**验证点：**
- ✅ 详情弹窗正常显示
- ✅ 显示字典名称、唯一编码等字段

---

## TC04: 删除数据字典

```bash
# 1. 导航到字典管理页面
browser_navigate: url=http://localhost:5666/sys/dict/index

# 2. 在字典名称搜索框输入
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_EDITED_{TC03的timestamp}

# 3. 点击查询按钮
browser_click: target=button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击删除按钮（下拉菜单）
browser_click: target=.ant-table-row:has-text("E2E_DICT_EDITED_{TC03的timestamp}") .ant-btn-sm:has-text("更多")
browser_click: target=.ant-dropdown >> text=删除

# 6. 在确认弹窗中点击确定
browser_click: target=[role="alertdialog"] button:has-text("确 定")

# 7. 等待操作完成
browser_snapshot: 
```

**验证点：**
- ✅ 显示"删除成功"提示
- ✅ 字典从列表消失

---

## TC05: 新增字典项

> **说明**：字典项在 Drawer 中打开

```bash
# 1. 导航到字典管理页面
browser_navigate: url=http://localhost:5666/sys/dict/index

# 2. 在字典名称搜索框输入（使用已有的字典或先创建）
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_{某个存在的timestamp}

# 3. 点击查询按钮
browser_click: target=button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击字典项按钮
browser_click: target=.ant-table-row:has-text("E2E_DICT_{某个存在的timestamp}") button:has-text("字典项")

# 6. 等待 Drawer 打开
browser_snapshot: 

# 7. 在 Drawer 中点击新增按钮
browser_click: target=.ant-drawer button:has-text("新增")

# 8. 等待弹窗打开
browser_snapshot: 

# 9. 填写表单 - 字典项名称
browser_type: target=[role="dialog"] input[placeholder="请输入字典项名称"] text=E2E_DICT_ITEM_{timestamp}

# 10. 填写表单 - 字典值
browser_type: target=[role="dialog"] input[placeholder="请输入字典值"] text=E2E_DICT_ITEM_{timestamp}

# 11. 点击确认按钮
browser_click: target=[role="dialog"] button:has-text("确 认")

# 12. 等待操作完成
browser_snapshot: 
```

**验证点：**
- ✅ 显示"保存成功"提示
- ✅ 新字典项出现在列表中

---

## TC06: 编辑字典项

```bash
# 1. 在 TC05 打开的字典项 Drawer 中
# （继续上一步操作）

# 2. 在字典项名称搜索框输入
browser_type: target=.ant-drawer input[placeholder="请输入岗位名称"] text=E2E_DICT_ITEM_{TC05的timestamp}

# 3. 点击查询按钮
browser_click: target=.ant-drawer button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击编辑按钮
browser_click: target=.ant-drawer .ant-table-row:has-text("E2E_DICT_ITEM_{TC05的timestamp}") button:has-text("编辑")

# 6. 等待弹窗打开
browser_snapshot: 

# 7. 清空并填写新的字典项名称
browser_click: target=[role="dialog"] input[placeholder="请输入字典项名称"]
browser_press_key: target=[role="dialog"] input[placeholder="请输入字典项名称"] key=Ctrl+a
browser_type: target=[role="dialog"] input[placeholder="请输入字典项名称"] text=E2E_DICT_ITEM_EDITED_{timestamp}

# 8. 点击确认按钮
browser_click: target=[role="dialog"] button:has-text("确 认")

# 9. 等待操作完成
browser_snapshot: 
```

**验证点：**
- ✅ 显示"保存成功"提示
- ✅ 字典项名称已更新

---

## TC07: 查看字典项详情

```bash
# 1. 在 TC06 的字典项列表中
# （继续上一步操作）

# 2. 在字典项名称搜索框输入
browser_type: target=.ant-drawer input[placeholder="请输入岗位名称"] text=E2E_DICT_ITEM_EDITED_{TC06的timestamp}

# 3. 点击查询按钮
browser_click: target=.ant-drawer button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击详情按钮
browser_click: target=.ant-drawer .ant-table-row:has-text("E2E_DICT_ITEM_EDITED_{TC06的timestamp}") button:has-text("详情")

# 6. 等待弹窗打开
browser_snapshot: 

# 7. 验证详情内容
```

**验证点：**
- ✅ 详情弹窗正常显示
- ✅ 显示字典项名称、字典值等字段

---

## TC08: 删除字典项

```bash
# 1. 在 TC07 的字典项列表中
# （继续上一步操作）

# 2. 在字典项名称搜索框输入
browser_type: target=.ant-drawer input[placeholder="请输入岗位名称"] text=E2E_DICT_ITEM_EDITED_{TC07的timestamp}

# 3. 点击查询按钮
browser_click: target=.ant-drawer button:has-text("搜 索")

# 4. 等待搜索结果
browser_snapshot: 

# 5. 点击删除按钮（下拉菜单）
browser_click: target=.ant-drawer .ant-table-row:has-text("E2E_DICT_ITEM_EDITED_{TC07的timestamp}") .ant-btn-sm:has-text("更多")
browser_click: target=.ant-drawer .ant-dropdown >> text=删除

# 6. 在确认弹窗中点击确定
browser_click: target=[role="alertdialog"] button:has-text("确 定")

# 7. 等待操作完成
browser_snapshot: 
```

**验证点：**
- ✅ 显示"删除成功"提示
- ✅ 字典项从列表消失

---

## 快速执行脚本

### 字典管理完整测试

```bash
# TC01: 新增
browser_navigate: url=http://localhost:5666/sys/dict/index
browser_click: target=button:has-text("新增")
browser_type: target=[role="dialog"] input[placeholder="请输入字典名称"] text=E2E_DICT_1748334600
browser_type: target=[role="dialog"] input[placeholder="请输入唯一编码"] text=E2E_DICT_1748334600
browser_click: target=[role="dialog"] button:has-text("确 认")
browser_snapshot: 

# TC02: 编辑
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_1748334600
browser_click: target=button:has-text("搜 索")
browser_click: target=.ant-table-row:has-text("E2E_DICT_1748334600") .ant-btn-sm:has-text("更多")
browser_click: target=.ant-dropdown >> text=编辑
browser_click: target=[role="dialog"] input[placeholder="请输入字典名称"]
browser_press_key: target=[role="dialog"] input[placeholder="请输入字典名称"] key=Ctrl+a
browser_type: target=[role="dialog"] input[placeholder="请输入字典名称"] text=E2E_DICT_EDITED_1748334600
browser_click: target=[role="dialog"] button:has-text("确 认")
browser_snapshot: 

# TC03: 详情
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_EDITED_1748334600
browser_click: target=button:has-text("搜 索")
browser_click: target=.ant-table-row:has-text("E2E_DICT_EDITED_1748334600") button:has-text("详情")
browser_snapshot: 

# TC04: 删除
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_DICT_EDITED_1748334600
browser_click: target=button:has-text("搜 索")
browser_click: target=.ant-table-row:has-text("E2E_DICT_EDITED_1748334600") .ant-btn-sm:has-text("更多")
browser_click: target=.ant-dropdown >> text=删除
browser_click: target=[role="alertdialog"] button:has-text("确 定")
browser_snapshot: 
```

### 字典项完整测试

```bash
# TC05: 新增字典项
browser_navigate: url=http://localhost:5666/sys/dict/index
browser_type: target=input[placeholder="请输入岗位名称"] text=某个存在的字典
browser_click: target=button:has-text("搜 索")
browser_click: target=.ant-table-row:has-text("某个存在的字典") button:has-text("字典项")
browser_click: target=.ant-drawer button:has-text("新增")
browser_type: target=[role="dialog"] input[placeholder="请输入字典项名称"] text=E2E_DICT_ITEM_1748334600
browser_type: target=[role="dialog"] input[placeholder="请输入字典值"] text=E2E_DICT_ITEM_1748334600
browser_click: target=[role="dialog"] button:has-text("确 认")
browser_snapshot: 

# TC06: 编辑字典项
browser_type: target=.ant-drawer input[placeholder="请输入岗位名称"] text=E2E_DICT_ITEM_1748334600
browser_click: target=.ant-drawer button:has-text("搜 索")
browser_click: target=.ant-drawer .ant-table-row:has-text("E2E_DICT_ITEM_1748334600") button:has-text("编辑")
browser_click: target=[role="dialog"] input[placeholder="请输入字典项名称"]
browser_press_key: target=[role="dialog"] input[placeholder="请输入字典项名称"] key=Ctrl+a
browser_type: target=[role="dialog"] input[placeholder="请输入字典项名称"] text=E2E_DICT_ITEM_EDITED_1748334600
browser_click: target=[role="dialog"] button:has-text("确 认")
browser_snapshot: 

# TC07: 详情
browser_type: target=.ant-drawer input[placeholder="请输入岗位名称"] text=E2E_DICT_ITEM_EDITED_1748334600
browser_click: target=.ant-drawer button:has-text("搜 索")
browser_click: target=.ant-drawer .ant-table-row:has-text("E2E_DICT_ITEM_EDITED_1748334600") button:has-text("详情")
browser_snapshot: 

# TC08: 删除
browser_type: target=.ant-drawer input[placeholder="请输入岗位名称"] text=E2E_DICT_ITEM_EDITED_1748334600
browser_click: target=.ant-drawer button:has-text("搜 索")
browser_click: target=.ant-drawer .ant-table-row:has-text("E2E_DICT_ITEM_EDITED_1748334600") .ant-btn-sm:has-text("更多")
browser_click: target=.ant-drawer .ant-dropdown >> text=删除
browser_click: target=[role="alertdialog"] button:has-text("确 定")
browser_snapshot: 
```

---

## 关键选择器备忘

| 场景 | 选择器 |
|------|--------|
| Modal 确认按钮 | `[role="dialog"] button:has-text("确 认")` |
| Drawer 确认按钮 | `.ant-drawer button:has-text("确 认")` |
| 确认弹窗确定 | `[role="alertdialog"] button:has-text("确 定")` |
| 搜索框 | `input[placeholder="请输入岗位名称"]` |
| 表单输入框 | `[role="dialog"] input[placeholder="请输入字典名称"]` |
| 下拉触发 | `.ant-btn-sm:has-text("更多")` |
| 下拉菜单项 | `.ant-dropdown >> text=编辑` |
| 表格行操作按钮 | `.ant-table-row:has-text("xxx") button:has-text("详情")` |

**注意：** Vben Modal 的确认按钮文本为 `确 认`（中间有空格）
