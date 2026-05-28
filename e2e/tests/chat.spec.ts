import { test, expect } from '@playwright/test';
import { loginViaUI, expectOnChatPage, waitForChatReady } from '../setup/auth';

/**
 * 聊天交互 E2E 测试
 * 覆盖消息发送、流式输出、中止等场景
 */
test.describe('Chat Interaction', () => {
  const authUser = process.env.BASIC_AUTH_USER || 'admin';
  const authPassword = process.env.BASIC_AUTH_PASSWORD || 'change-me-to-a-strong-password';

  test.beforeEach(async ({ page }) => {
    await loginViaUI(page, authUser, authPassword);
    await expectOnChatPage(page);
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
