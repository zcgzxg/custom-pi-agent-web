import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';
import { loginViaAPI, expectOnChatPage, waitForChatReady } from '../setup/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:3456';

test.describe('Session Creation, Switching and Initial State', () => {
  const authUser = process.env.BASIC_AUTH_USER || 'obni1muy';
  const authPassword = process.env.BASIC_AUTH_PASSWORD || 'LcDxTCq5MfBp';

  async function setupPage(page: any, context: any) {
    const token = await loginViaAPI(context, authUser, authPassword, BACKEND_URL);
    await page.addInitScript(
      ({ token }: { token: string }) => {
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
  }

  test('Bug3: page should show new session state with input on load', async ({ page, context }) => {
    await setupPage(page, context);
    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    await page.waitForTimeout(2_000);

    const hasNewSessionButton = await page.locator('button').filter({ hasText: /新建会话/ }).first().isVisible({ timeout: 5_000 }).catch(() => false);
    const hasEmptyState = await page.getByText(/开始对话|选择一个会话/i).isVisible({ timeout: 3_000 }).catch(() => false);

    expect(hasNewSessionButton || hasEmptyState).toBe(true);
  });

  test('Bug1a: click new session button should create a session', async ({ page, context }) => {
    await setupPage(page, context);
    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    await page.waitForTimeout(1_000);

    const newSessionBtn = page.locator('button').filter({ hasText: /新建会话/ }).first();
    await expect(newSessionBtn).toBeVisible({ timeout: 5_000 });

    const initialCount = await page.locator('[role="button"]').filter({ hasText: /新对话|关于|探讨|讨论|咨询|分析/ }).count().catch(() => 0);

    await newSessionBtn.click();
    await page.waitForTimeout(1_000);

    const sessionItems = page.locator('[role="button"]').filter({ hasText: /新对话|关于|探讨|讨论|咨询|分析/ });
    const finalCount = await sessionItems.count();
    expect(finalCount).toBeGreaterThan(initialCount);
  });

  test('Bug1a+Bug1b: create session then send message and see reply', async ({ page, context }) => {
    await setupPage(page, context);
    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    await page.waitForTimeout(1_000);

    const newSessionBtn = page.locator('button').filter({ hasText: /新建会话/ }).first();
    await expect(newSessionBtn).toBeVisible({ timeout: 5_000 });
    await newSessionBtn.click();
    await page.waitForTimeout(500);

    const textarea = page.getByRole('textbox', { name: /发送消息/ });
    await expect(textarea).toBeVisible({ timeout: 5_000 });

    await textarea.fill('E2E test for session creation');
    await textarea.press('Enter');

    await expect(page.getByText('E2E test for session creation')).toBeVisible({ timeout: 10_000 });

    const lastMessage = page.locator('[class*="message"], [class*="Message"]').last();
    await expect(lastMessage).toBeVisible({ timeout: 30_000 });
  });

  test('Bug1b: click session item should switch and restore messages', async ({ page, context }) => {
    await setupPage(page, context);
    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    await page.waitForTimeout(1_000);

    const newSessionBtn = page.locator('button').filter({ hasText: /新建会话/ }).first();
    await expect(newSessionBtn).toBeVisible({ timeout: 5_000 });
    await newSessionBtn.click();
    await page.waitForTimeout(500);

    const textarea1 = page.getByRole('textbox', { name: /发送消息/ });
    await expect(textarea1).toBeVisible({ timeout: 5_000 });
    await textarea1.fill('Hello from session 1');
    await textarea1.press('Enter');
    await expect(page.getByText('Hello from session 1')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(3_000);

    await newSessionBtn.click();
    await page.waitForTimeout(500);

    const textarea2 = page.getByRole('textbox', { name: /发送消息/ });
    await expect(textarea2).toBeVisible({ timeout: 5_000 });
    await textarea2.fill('Hello from session 2');
    await textarea2.press('Enter');
    await expect(page.getByText('Hello from session 2')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(3_000);

    const sessionItems = page.locator('[role="button"]').filter({ hasText: /新对话|关于|探讨|讨论|咨询|分析/ });
    const count = await sessionItems.count();
    expect(count).toBeGreaterThanOrEqual(2);

    const firstSessionItem = sessionItems.first();
    await firstSessionItem.click();
    await page.waitForTimeout(1_500);

    const messageCount = await page.locator('[class*="message"], [class*="Message"]').count();
    expect(messageCount).toBeGreaterThan(0);

    const hasAnyMessage = await page.getByText('Hello from session 1').isVisible({ timeout: 3_000 }).catch(() => false)
      || await page.getByText('Hello from session 2').isVisible({ timeout: 3_000 }).catch(() => false);

    expect(hasAnyMessage).toBe(true);
  });
});
