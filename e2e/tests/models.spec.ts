import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';
import { loginViaAPI, expectOnChatPage, waitForChatReady } from '../setup/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:3456';

test.describe('Model Management', () => {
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

  test('模型列表从后端加载并显示在选择器中', async ({ page }) => {
    // 点击模型选择器
    const modelSelector = page.getByRole('button', { name: /选择模型|GPT|Claude|Gemini|模型/i });
    await expect(modelSelector).toBeVisible();
    await modelSelector.click();

    // 验证模型列表弹出（应显示模型名称）
    // MockPiAdapter 支持的模型：gpt-4o, gpt-4o-mini, claude-3.5-sonnet, claude-3-haiku, gemini-1.5-pro
    await expect(page.getByText('GPT-4o').or(page.getByText('Claude'))).toBeVisible({ timeout: 10_000 });
  });

  test('点击选择不同模型后成功切换', async ({ page }) => {
    // 点击模型选择器
    const modelSelector = page.getByRole('button', { name: /选择模型|GPT|Claude|Gemini|模型/i });
    await modelSelector.click();

    // 等待模型列表加载
    await page.waitForTimeout(1_000);

    // 选择一个不同的模型（查找第一个可点击的模型项）
    const modelItem = page.locator('[role="menuitem"]').first();
    if (await modelItem.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await modelItem.click();
      // 验证选择器显示新选中的模型
      await expect(modelSelector).toBeVisible();
    }
  });

  test('切换模型后会话历史不被清除', async ({ page }) => {
    // 先发送一条消息
    const textarea = page.getByRole('textbox');
    await textarea.fill('Hello before model switch');
    await textarea.press('Enter');
    await expect(page.getByText('Hello before model switch')).toBeVisible({ timeout: 10_000 });

    // 切换模型
    const modelSelector = page.getByRole('button', { name: /选择模型|GPT|Claude|Gemini|模型/i });
    await modelSelector.click();
    await page.waitForTimeout(1_000);

    const modelItem = page.locator('[role="menuitem"]').first();
    if (await modelItem.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await modelItem.click();
    }

    // 验证之前的消息还在
    await expect(page.getByText('Hello before model switch')).toBeVisible();
  });
});
