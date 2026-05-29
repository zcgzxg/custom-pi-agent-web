import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';
import { loginViaAPI, expectOnChatPage, waitForChatReady } from '../setup/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:3456';

test.describe('Session Management', () => {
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

  test('创建新会话成功并出现在侧边栏', async ({ page }) => {
    // 查找新建会话按钮
    const newSessionBtn = page.getByRole('button', { name: /新建|new session|创建会话|\+/i });
    await expect(newSessionBtn).toBeVisible();

    await newSessionBtn.click();

    // 验证新会话出现在侧边栏
    const sessionList = page.locator('[class*="session"], [class*="Session"]').first();
    await expect(sessionList).toBeVisible();
  });

  test('点击会话列表项切换会话', async ({ page }) => {
    // 先创建一些会话（通过发送消息）
    const textarea = page.getByRole('textbox');
    await textarea.fill('测试会话切换');
    await page.keyboard.press('Enter');

    // 等待消息发送
    await page.waitForTimeout(2_000);

    // 点击侧边栏中的会话
    const sessionItems = page.locator('[class*="SessionItem"], [class*="session-item"]').first();
    await sessionItems.click();

    // 验证切换成功（侧边栏高亮变化）
    await expect(sessionItems).toHaveClass(/active|Active/);
  });

  test('删除会话成功并从列表消失', async ({ page }) => {
    // 查找会话列表中的删除按钮
    // SessionItem 组件通常有删除/更多操作按钮
    const sessionItem = page.locator('[class*="SessionItem"]').first();
    await sessionItem.hover();

    // 查找删除按钮（可能是垃圾桶图标或更多菜单）
    const deleteBtn = sessionItem.locator('button[title*="删除"], button[aria-label*="删除"], svg[data-icon="trash"]').first();
    if (await deleteBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      const sessionCount = await page.locator('[class*="SessionItem"]').count();

      await deleteBtn.click();

      // 如果有确认对话框，点击确认
      const confirmBtn = page.getByRole('button', { name: /确认|确定|删除|delete/i });
      if (await confirmBtn.isVisible({ timeout: 1_000 }).catch(() => false)) {
        await confirmBtn.click();
      }

      // 验证会话减少
      const newCount = await page.locator('[class*="SessionItem"]').count();
      expect(newCount).toBeLessThan(sessionCount);
    }
  });

  test('删除当前查看的会话后自动切换', async ({ page }) => {
    // 先确保有至少 2 个会话
    const newSessionBtn = page.getByRole('button', { name: /新建|new session|创建会话|\+/i });
    await newSessionBtn.click();
    await page.waitForTimeout(500);

    // 点击第一个会话
    const firstSession = page.locator('[class*="SessionItem"]').first();
    await firstSession.click();
    await page.waitForTimeout(500);

    // 获取删除前的会话数
    const sessionCount = await page.locator('[class*="SessionItem"]').count();

    // 删除当前会话
    await firstSession.hover();
    const deleteBtn = firstSession.locator('button[title*="删除"], button[aria-label*="删除"]').first();
    if (await deleteBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await deleteBtn.click();
      const confirmBtn = page.getByRole('button', { name: /确认|确定|删除|delete/i });
      if (await confirmBtn.isVisible({ timeout: 1_000 }).catch(() => false)) {
        await confirmBtn.click();
      }

      await page.waitForTimeout(500);

      // 验证仍有会话存在（自动切换）
      const newCount = await page.locator('[class*="SessionItem"]').count();
      if (sessionCount > 1) {
        expect(newCount).toBe(sessionCount - 1);
      }
    }
  });
});
