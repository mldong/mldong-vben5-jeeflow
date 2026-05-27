# 岗位管理测试用例（web-antd）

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

# TC01: 新增岗位
browser_navigate: http://localhost:5666/sys/post/index
browser_click: target=text=新增
browser_type: target=[role="dialog"] input[name="name"] text=E2E_POST_{timestamp}
browser_type: target=[role="dialog"] input[name="code"] text=E2E_POST_{timestamp}
browser_type: target=[role="dialog"] input[name="sort"] text=100
browser_click: target=button:has-text("确 认")

# TC02: 编辑岗位
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_POST_{timestamp}
browser_click: target=text=搜 索
browser_click: target=text=编辑
browser_type: target=[role="dialog"] input[name="name"] text=E2E_POST_EDITED_{timestamp}
browser_click: target=button:has-text("确 认")

# TC03: 查看详情
browser_type: target=input[placeholder="请输入岗位名称"] text=E2E_POST_EDITED_{timestamp}
browser_click: target=text=搜 索
browser_click: target=text=详情
browser_press_key: target=[role="dialog"] key=Escape

# TC04: 删除（取消）
browser_click: target=table button.ant-btn-icon-only
browser_click: target=text=删除
browser_click: target=text=取 消

# TC05: 删除（确认）
browser_click: target=table button.ant-btn-icon-only
browser_click: target=text=删除
browser_click: target=text=确 认
```

---

## 选择器参考

| 场景 | 选择器 |
|------|--------|
| 弹窗 | `[role="dialog"]` |
| 表单输入框 | `[role="dialog"] input[name="{field}"]` |
| 搜索框 | `input[placeholder="请输入岗位名称"]` |
| 搜索按钮 | `text=搜 索` |
| 新增按钮 | `text=新增` |
| 表格行编辑 | `text=编辑` |
| 表格行详情 | `text=详情` |
| 删除按钮 | `table button.ant-btn-icon-only` → `text=删除` |
| 确认按钮 | `button:has-text("确 认")` |
| 取消按钮 | `text=取 消` |

---

## 测试报告

| 用例 | 执行时间 | 结果 | 问题 |
|------|----------|------|------|
| TC01 | 2024-05-27 16:05 | ✅ | - |
| TC02 | 2024-05-27 16:06 | ✅ | - |
| TC03 | 2024-05-27 16:06 | ✅ | - |
| TC04 | 2024-05-27 16:07 | ✅ | - |
| TC05 | 2024-05-27 16:07 | ✅ | - |

### 问题记录

| # | 用例 | 问题描述 | 解决方案 | 状态 |
|---|------|----------|----------|------|
| - | - | - | - | - |
