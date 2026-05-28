# RBAC 权限完整流程测试（web-antd）

## 基于

`rbac-permission.md` | 生成时间: 2024-05-27

---

## MCP 测试命令

### 阶段一：准备阶段

#### 1.1 创建测试角色

```bash
browser_navigate: http://localhost:5666/sys/role/index
browser_click: target=button:has-text("新增")
browser_type: target=[role="dialog"] input[name="name"] text=E2E_ROLE_{timestamp}
browser_type: target=[role="dialog"] input[name="code"] text=E2E_ROLE_{timestamp}
browser_type: target=[role="dialog"] input[name="sort"] text=100
browser_click: target=button:has-text("确 认")
```

#### 1.2 创建测试用户

```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_click: target=button:has-text("新增")
browser_type: target=[role="dialog"] input[name="userName"] text=E2E_USER_{timestamp}
browser_type: target=[role="dialog"] input[name="realName"] text=E2E测试用户_{timestamp}
browser_type: target=[role="dialog"] input[name="phone"] text=13800138001
browser_type: target=[role="dialog"] input[name="password"] text=123456
browser_click: target=button:has-text("确 认")
```

### 阶段二：权限配置

#### 2.1 为测试角色授权菜单

```bash
browser_navigate: http://localhost:5666/sys/role/index
browser_type: target=input[placeholder*="角色名称"] text=E2E_ROLE_{timestamp}
browser_click: target=button:has-text("查 询")
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_click: target=.ant-dropdown-menu-item:has-text("授权菜单")
# 在菜单树中选择（根据实际 UI 调整）
browser_click: target=button:has-text("确 定")
```

#### 2.2 为测试用户分配角色

```bash
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=input[placeholder*="用户名"] text=E2E_USER_{timestamp}
browser_click: target=button:has-text("查 询")
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_click: target=.ant-dropdown-menu-item:has-text("分配角色")
# 在角色列表中选择
browser_click: target=button:has-text("确 定")
```

### 阶段三：验证阶段

#### 3.1 退出当前登录

```bash
browser_click: target=[aria-label="用户头像"]  # 或其他头像选择器
browser_click: target=button:has-text("退出登录")
```

#### 3.2 用测试用户登录

```bash
browser_navigate: http://localhost:5666/auth/login
browser_type: target=input[name="userName"] text=E2E_USER_{timestamp}
browser_type: target=input[name="password"] text=123456
browser_click: target=button:has-text("登录")
```

#### 3.3-3.4 验证权限

```bash
# 验证左侧菜单只显示授权的菜单项
browser_snapshot
```

### 阶段四：清理

#### 4.1 重新登录管理员

```bash
browser_click: target=[aria-label="用户头像"]
browser_click: target=button:has-text("退出登录")
browser_navigate: http://localhost:5666/auth/login
browser_type: target=input[name="userName"] text=admin
browser_type: target=input[name="password"] text=123456
browser_click: target=button:has-text("登录")
```

#### 4.2 删除测试数据

```bash
# 删除用户
browser_navigate: http://localhost:5666/sys/user/index
browser_type: target=input[placeholder*="用户名"] text=E2E_USER_{timestamp}
browser_click: target=button:has-text("查 询")
browser_click: target=table tbody tr:first-child .ant-checkbox-input
browser_click: target=button:has-text("删除")
browser_click: target=button:has-text("确 认")

# 删除角色
browser_navigate: http://localhost:5666/sys/role/index
browser_type: target=input[placeholder*="角色名称"] text=E2E_ROLE_{timestamp}
browser_click: target=button:has-text("查 询")
browser_hover: target=table tbody tr:first-child button.ant-btn-icon-only
browser_click: target=.ant-dropdown-menu-item:has-text("删除")
browser_click: target=button:has-text("确 认")
```

---

## 选择器参考

详见 `__tests__/selectors/antd.ts`

| 场景 | 选择器 |
|------|--------|
| Vben Modal 弹窗 | `[role="dialog"]` |
| 表单输入框 | `[role="dialog"] input[name="{field}"]` |
| 新增按钮 | `button:has-text("新增")` |
| 查询按钮 | `button:has-text("查 询")` |
| 确认按钮 | `button:has-text("确 认")`（注意空格） |
| 取消按钮 | `button:has-text("取 消")` |
| 头像 | `[aria-label="用户头像"]` |
| 退出登录 | `button:has-text("退出登录")` |

---

## 测试注意事项

### 授权菜单
- 勾选父节点时，子节点也会被勾选
- 如需精确授权，应只勾选**叶子节点**（带 `file` 图标）
- 保存后弹窗**不会自动关闭**，需要手动关闭
- 验证方式：关闭后重新打开授权菜单，确认叶子节点已被勾选

### 权限验证
- 用测试用户登录后，应**回到首页**查看分配的菜单
- 不能直接访问未分配的页面（如 `/sys/role/index`），否则显示404
- 应点击菜单验证是否可以正常打开
