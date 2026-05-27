/**
 * 登录相关公共函数
 */

import type { Page } from '@playwright/test';

import { expect } from '@playwright/test';

/**
 * 简化登录（无验证码场景）
 * 适用于: web-antd, web-antdv-next
 */
export async function authLoginSimple(
  page: Page,
  username: string,
  password: string,
): Promise<void> {
  await page.goto('/auth/login');

  // 填写登录表单
  await page.locator('input[type="text"]').first().fill(username);
  await page.locator('input[type="password"]').fill(password);

  // 点击登录按钮
  await page.locator('button:has-text("登录")').click();

  // 验证登录成功（跳转到分析页）
  await expect(page).toHaveURL(/.*\/analytics/);

  // 验证用户名显示
  await expect(page.locator('button:has-text("蒙立东")')).toBeVisible();
}

/**
 * 登出
 */
export async function logout(page: Page): Promise<void> {
  // 点击用户头像
  await page.locator('button:has-text("蒙立东")').click();

  // 点击退出登录
  await page.locator('text=退出登录').click();

  // 验证跳转到登录页
  await expect(page).toHaveURL(/.*\/auth\/login/);
}

/**
 * 等待消息提示消失
 */
export async function waitForMessage(
  page: Page,
  timeout = 3000,
): Promise<void> {
  await page.waitForTimeout(timeout);
}
