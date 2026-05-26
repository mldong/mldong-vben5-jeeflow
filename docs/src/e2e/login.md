# 登录测试

## 前提条件

- 测试服务器已启动（默认：http://localhost:5666）
- 测试账号：superAdmin / 123456

## 测试步骤

### 1. 打开登录页

```
1. 导航到 http://localhost:5666/auth/login
2. 验证页面标题包含"登录"
```

### 2. 执行登录

> **Playwright MCP 优化方案**：使用 `slowly` 模式逐字输入，并配合 Tab 键切换焦点

```
1. 点击用户名输入框获取焦点
2. 使用 slowly 模式输入：superAdmin
3. 按 Tab 键切换到密码输入框
4. 使用 slowly 模式输入：123456
5. 点击"登录"按钮
```

**Playwright MCP 命令示例**：

```javascript
// 1. 导航到登录页
await page.goto('http://localhost:5666/auth/login');

// 2. 点击用户名输入框
await page.locator("input[name='userName']").click();

// 3. 使用 slowly 模式输入用户名
await page.locator("input[name='userName']").pressSequentially('superAdmin');

// 4. 按 Tab 切换到密码框
await page.keyboard.press('Tab');

// 5. 使用 slowly 模式输入密码
await page.locator("input[name='password']").pressSequentially('123456');

// 6. 点击登录按钮
await page.locator('button:has-text("登录")').click();
```

**备选方案**：如果上述方法无效，使用 `browser_evaluate` 直接设置值

```javascript
// 直接设置输入框值
await page.evaluate(() => {
  const userInput = document.querySelector('input[name="userName"]');
  const passInput = document.querySelector('input[name="password"]');
  userInput.value = 'superAdmin';
  passInput.value = '123456';
  userInput.dispatchEvent(new Event('change', { bubbles: true }));
  passInput.dispatchEvent(new Event('change', { bubbles: true }));
});
```

### 3. 验证登录结果

```
验证：页面 URL 跳转到 /analytics 或首页
验证：页面显示"超级管理员"或用户信息
验证：不再显示登录表单
```

## 失败处理

如果登录失败：

1. 检查浏览器控制台是否有错误
2. 验证账号密码是否正确
3. 验证后端服务是否正常

**常见问题**：

- 表单验证报错"请输入密码"：确保使用 `slowly` 模式输入，或使用 `pressSequentially` 方法
- 输入框值被填反：先清空输入框再重新输入
- 验证通过但未跳转：检查后端 API 是否正常返回
