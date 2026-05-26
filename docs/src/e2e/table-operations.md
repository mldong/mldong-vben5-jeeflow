# Vben5 表格操作通用指南

> E2E 自动化测试中的表格交互规范（适用于 sys、dev、wf、biz 等所有模块）

## 1. 表格操作按钮类型

Vben5 表格的操作列通常包含两种类型的按钮：

### 1.1 文本按钮

直接可见的按钮，如：详情、编辑、授权菜单、成员管理

```
- button "详情"
- button "编辑"
- button "授权菜单"
```

### 1.2 图标按钮（更多操作）

隐藏在操作列末尾的图标按钮，需要 hover 才能显示下拉菜单

```
- button [空图标]  ← 更多操作按钮
```

## 2. 图标按钮交互流程

### 2.1 标准操作流程

```
1. 定位到目标行的图标按钮
2. 将鼠标 hover 到图标上（不是点击）
3. 等待下拉菜单出现
4. 点击下拉菜单中的选项
5. 处理后续弹窗（如确认对话框）
```

### 2.2 Playwright MCP 操作示例

#### Step 1: Hover 到图标按钮

```javascript
// 使用 browser_evaluate 触发 hover
() => {
  const tableRows = document.querySelectorAll('tr');
  for (const row of tableRows) {
    if (row.textContent?.includes('目标关键词')) {
      const buttons = row.querySelectorAll('button');
      const lastBtn = buttons[buttons.length - 1]; // 最后一个是更多图标
      if (lastBtn) {
        lastBtn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        return 'Hovered';
      }
    }
  }
  return 'Not found';
};
```

#### Step 2: 等待下拉菜单出现

```javascript
// 使用 browser_snapshot 获取快照
{"mode": "interactive"}
```

#### Step 3: 点击下拉菜单项

```javascript
// 点击"删除"等菜单项
() => {
  const menuItems = document.querySelectorAll(
    '.ant-dropdown-menu-item, [role="menuitem"]',
  );
  for (const item of menuItems) {
    if (item.textContent?.trim() === '删除') {
      item.click();
      return 'Clicked delete';
    }
  }
  return 'Not found';
};
```

#### Step 4: 处理确认对话框

```javascript
// 点击确认按钮
() => {
  const buttons = document.querySelectorAll('button');
  for (const btn of buttons) {
    if (btn.textContent?.trim() === '确 认') {
      btn.click();
      return 'Confirmed';
    }
  }
  return 'Confirm not found';
};
```

## 3. 常见操作场景

### 3.1 删除数据

```
1. 找到目标行
2. Hover 到更多图标
3. 点击"删除"
4. 在确认对话框中点击"确认"
```

### 3.2 编辑数据

```
1. 找到目标行
2. Hover 到更多图标
3. 点击"编辑"
4. 填写表单并提交
```

### 3.3 批量删除

```
1. 勾选多个行的复选框
2. 点击批量操作按钮（如批量删除）
3. 在确认对话框中点击"确认"
```

## 4. 注意事项

### 4.1 必须先 Hover

- 图标按钮的触发方式是 **hover**，不是直接点击
- 直接点击图标可能会触发其他操作（如打开详情弹窗）
- 下拉菜单使用 ant-design-vue 的 Dropdown 组件

### 4.2 确认后再操作

- 删除操作必须确认，防止误删
- 确认对话框通常包含"取消"和"确认"两个按钮

### 4.3 验证操作结果

- 删除后检查列表是否更新
- 确认对话框关闭后验证数据是否已删除

## 5. 调试技巧

### 5.1 查看表格结构

```javascript
// 打印所有行内容
() => {
  const rows = document.querySelectorAll('tr');
  rows.forEach((row, i) => {
    console.log(`Row ${i}:`, row.textContent?.substring(0, 100));
  });
  return 'OK';
};
```

### 5.2 查看按钮数量

```javascript
// 统计每行按钮数量
() => {
  const rows = document.querySelectorAll('tr');
  for (const row of rows) {
    if (row.textContent?.includes('目标关键词')) {
      const buttons = row.querySelectorAll('button');
      console.log('Buttons count:', buttons.length);
      buttons.forEach((btn, i) => {
        console.log(`Button ${i}:`, btn.textContent?.trim());
      });
    }
  }
  return 'OK';
};
```

## 6. 相关文档

- [RBAC 权限流程测试](./sys/flows/rbac-permission.md) - 完整的权限配置测试示例
- [用户管理测试](./sys/user/user-management.md) - 用户相关操作
- [角色管理测试](./sys/role/role-management.md) - 角色相关操作
