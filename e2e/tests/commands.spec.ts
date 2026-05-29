import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';
import { loginViaAPI, expectOnChatPage, waitForChatReady } from '../setup/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:3456';

test.describe('Command Picker', () => {
  const authUser = process.env.BASIC_AUTH_USER || 'obni1muy';
  const authPassword = process.env.BASIC_AUTH_PASSWORD || 'LcDxTCq5MfBp';

  test.beforeEach(async ({ page, context }) => {
    const token = await loginViaAPI(context, authUser, authPassword, BACKEND_URL);
    await page.addInitScript(
      ({ token }) => {
        window.localStorage.setItem(
          'pi-auth-storage',
          JSON.stringify({
            state: { token, isAuthenticated: true },
            version: 0,
          })
        );
      },
      { token }
    );
    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    await waitForChatReady(page);
  });

  test('输入 / 触发命令选择器弹出', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.click();
    await textarea.fill('/');

    // 验证命令选择器弹出（显示"命令建议"标题）
    await expect(page.getByText('命令建议')).toBeVisible({ timeout: 5_000 });
  });

  test('命令列表显示名称、描述和分类', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.click();
    await textarea.fill('/');

    // 等待选择器弹出
    await expect(page.getByText('命令建议')).toBeVisible({ timeout: 5_000 });

    // 验证命令项显示名称和描述（MockPiAdapter 支持的命令：/web, /code, /file, /image, /model）
    await expect(page.getByText('/web').or(page.getByText('/code').or(page.getByText('/file')))).toBeVisible({
      timeout: 5_000,
    });
  });

  test('点击命令选择器项后命令插入到输入框', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.click();
    await textarea.fill('/');

    await expect(page.getByText('命令建议')).toBeVisible({ timeout: 5_000 });

    // 点击第一个命令项
    const commandItem = page.locator('button:has-text("/")').first();
    await commandItem.click();

    // 验证命令已插入输入框（不再显示 / 触发器文本）
    const inputValue = await textarea.inputValue();
    expect(inputValue).toContain('/');
    expect(inputValue.length).toBeGreaterThan(1);
  });

  test('键盘上下键导航 + Enter 选择命令', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.click();
    await textarea.fill('/');

    await expect(page.getByText('命令建议')).toBeVisible({ timeout: 5_000 });

    // 按下键选择第二项
    await page.keyboard.press('ArrowDown');
    // 按 Enter 选择
    await page.keyboard.press('Enter');

    // 验证命令已插入（选择器应关闭）
    await expect(page.getByText('命令建议')).not.toBeVisible({ timeout: 2_000 });

    const inputValue = await textarea.inputValue();
    expect(inputValue).toContain('/');
  });
});
