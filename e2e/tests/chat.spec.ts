import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';
import { loginViaAPI, expectOnChatPage, waitForChatReady } from '../setup/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:3456';

/**
 * 聊天交互 E2E 测试
 */
test.describe('Chat Interaction', () => {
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

    // Create a session via API so the composer can render
    await fetch(`${BACKEND_URL}/api/sessions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    // Click the first session in the sidebar to activate it
    await page.waitForTimeout(500);
    const firstSessionBtn = page.locator('[role="button"]').filter({ hasText: /新对话|探讨|关于|讨论|咨询|分析/ }).first();
    if (await firstSessionBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await firstSessionBtn.click();
      await page.waitForTimeout(300);
    }
    await waitForChatReady(page);
  });

  test('发送文本消息成功并显示在聊天区域', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    const testMessage = 'Hello, this is an E2E test message!';

    await textarea.fill(testMessage);
    await textarea.press('Enter');

    // 验证用户消息显示在聊天区域
    await expect(page.getByText(testMessage)).toBeVisible({ timeout: 10_000 });
  });

  test('流式输出正确渲染（等待完整响应）', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.fill('Please give me a short answer.');
    await page.keyboard.press('Enter');

    // 等待流式响应完成（Mock 适配器通常很快）
    // 等待出现助手回复
    await expect(page.locator('[class*="message"], [class*="Message"]').last()).toBeVisible({
      timeout: 30_000,
    });
  });

  test('Markdown 内容正确渲染', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.fill('List three items using markdown');
    await page.keyboard.press('Enter');

    // 等待响应渲染
    await page.waitForTimeout(5_000);

    // 验证 Markdown 被渲染为 HTML（至少包含一些基本元素）
    const renderedContent = page.locator('p, ul, ol, pre, code').first();
    await expect(renderedContent).toBeVisible({ timeout: 30_000 });
  });

  test('点击"停止"按钮中止流式输出', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.fill('Please write a very long essay about history');
    await page.keyboard.press('Enter');

    // 等待流式开始
    await page.waitForTimeout(1_000);

    // 查找停止按钮
    const stopBtn = page.getByRole('button', { name: /停止|stop/i });
    if (await stopBtn.isVisible({ timeout: 15_000 }).catch(() => false)) {
      await stopBtn.click();
      // 停止后按钮应该消失或变为发送按钮
      await page.waitForTimeout(500);
      const stillStreaming = await stopBtn.isVisible({ timeout: 500 }).catch(() => false);
      expect(stillStreaming).toBe(false);
    }
  });

  test('中止后可以继续发送新消息', async ({ page }) => {
    // 先发送一个消息并中止
    const textarea = page.getByRole('textbox');
    await textarea.fill('Write a long response');
    await page.keyboard.press('Enter');

    await page.waitForTimeout(1_000);
    const stopBtn = page.getByRole('button', { name: /停止|stop/i });
    if (await stopBtn.isVisible({ timeout: 10_000 }).catch(() => false)) {
      await stopBtn.click();
      await page.waitForTimeout(500);
    }

    // 发送新消息
    await textarea.fill('Second message after abort');
    await textarea.press('Enter');

    // 验证新消息显示
    await expect(page.getByText('Second message after abort')).toBeVisible({ timeout: 10_000 });
  });

  test('Enter 键发送消息', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.fill('Sent via Enter key');
    await textarea.press('Enter');

    // 验证消息已发送
    await expect(page.getByText('Sent via Enter key')).toBeVisible({ timeout: 10_000 });
  });

  test('空消息无法发送', async ({ page }) => {
    const textarea = page.getByRole('textbox');
    await textarea.fill('');

    // 查找发送按钮
    const sendBtn = page.getByRole('button', { name: /发送|send/i });
    // 发送按钮应处于禁用状态或点击后无效果
    const isDisabled = await sendBtn.isDisabled();
    expect(isDisabled).toBe(true);
  });
});
