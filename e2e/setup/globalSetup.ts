import { chromium, type FullConfig } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Playwright globalSetup
 * 1. 检测后端服务器是否运行
 * 2. 完成一次登录并保存 storageState
 * 所有测试复用此状态，避免重复登录
 */
export default async function globalSetup(config: FullConfig) {
  const backendUrl = process.env.E2E_BACKEND_URL || 'http://localhost:3000';
  const frontendUrl = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
  const authUser = process.env.BASIC_AUTH_USER || 'admin';
  const authPassword = process.env.BASIC_AUTH_PASSWORD || 'change-me-to-a-strong-password';

  // 1. 检测后端服务器
  try {
    const res = await fetch(`${backendUrl}/api/health`);
    if (!res.ok) {
      throw new Error(`Backend health check failed with status ${res.status}`);
    }
    console.log(`✅ Backend server running at ${backendUrl}`);
  } catch (err) {
    console.error(
      `❌ Backend server not running at ${backendUrl}.\n` +
      `   Please start it first: npm run server\n` +
      `   Or set E2E_BACKEND_URL to the correct URL.`,
    );
    process.exit(1);
  }

  // 2. 检测前端 Vite dev server
  try {
    const res = await fetch(frontendUrl);
    if (!res.ok) {
      throw new Error(`Frontend server check failed with status ${res.status}`);
    }
    console.log(`✅ Frontend server running at ${frontendUrl}`);
  } catch (err) {
    console.error(
      `⚠️  Frontend server not running at ${frontendUrl}.\n` +
      `   Please start it: npm run dev\n` +
      `   Or set E2E_FRONTEND_URL to the correct URL.\n` +
      `   Tests will continue but UI navigation may fail.`,
    );
  }

  // 3. 登录并保存 storageState
  const authDir = path.resolve(__dirname, '.auth');
  const storagePath = path.resolve(authDir, 'storageState.json');

  // 确保 .auth 目录存在
  fs.mkdirSync(authDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  // 导航到登录页面
  await page.goto(`${frontendUrl}/login`);

  // 填写登录表单
  await page.getByPlaceholder('用户名').fill(authUser);
  await page.getByPlaceholder('密码').fill(authPassword);

  // 点击登录按钮
  await page.getByRole('button', { name: /登录/i }).click();

  // 等待跳转到聊天页面
  try {
    await page.waitForURL('**/', { timeout: 10_000 });
    console.log('✅ Login successful, state saved');
  } catch {
    // 如果已经在首页，说明已认证
    const currentUrl = page.url();
    if (currentUrl.includes('/login')) {
      console.error('❌ Login failed - check credentials');
      await browser.close();
      process.exit(1);
    }
    console.log('✅ Already on chat page, state saved');
  }

  // 保存 storageState
  await context.storageState({ path: storagePath });
  await browser.close();

  console.log(`📁 Storage state saved to ${storagePath}`);
}
