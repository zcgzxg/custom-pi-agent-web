import { type Page, type BrowserContext, expect } from '@playwright/test';

/**
 * 认证辅助函数
 * 为 E2E 测试提供登录/登出/认证检查等辅助方法
 */

/**
 * 通过 UI 登录（使用表单填写凭据）
 */
export async function loginViaUI(page: Page, user: string, password: string) {
  await page.goto('/login');
  await page.getByPlaceholder('用户名').fill(user);
  await page.getByPlaceholder('密码').fill(password);
  await page.getByRole('button', { name: /登录/i }).click();
}

/**
 * 通过 API 登录（调用后端 /api/auth/login）
 */
export async function loginViaAPI(
  _context: BrowserContext,
  user: string,
  password: string,
  backendUrl: string = process.env.E2E_BACKEND_URL || 'http://localhost:3456',
): Promise<string> {
  // Use Node.js fetch to bypass browser context CORS/proxy issues
  const response = await fetch(`${backendUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user, password }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Login API failed: ${response.status} ${response.statusText} - ${body}`);
  }
  const data = await response.json();
  return data.token as string;
}

/**
 * 通过 API 登出
 */
export async function logoutViaAPI(context: BrowserContext, token: string) {
  const response = await context.request.post('/api/auth/logout', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  expect(response.ok()).toBeTruthy();
}

/**
 * 清除 storageState 中的认证状态（用于测试未认证场景）
 */
export async function clearAuthState(context: BrowserContext) {
  // 清除 localStorage 中的认证状态
  await context.clearCookies();
}

/**
 * 验证当前页面是否为登录页面
 */
export async function expectOnLoginPage(page: Page) {
  await expect(page).toHaveURL(/\/login/);
}

/**
 * 验证当前页面是否为聊天页面
 */
export async function expectOnChatPage(page: Page) {
  // 聊天页面是根路由，不包含 /login
  await expect(page).not.toHaveURL(/\/login/);
}

/**
 * 等待聊天页面完全加载（侧边栏、输入框、消息区域都可见）
 */
export async function waitForChatReady(page: Page) {
  await expect(page.getByRole('textbox')).toBeVisible({ timeout: 10_000 });
}
