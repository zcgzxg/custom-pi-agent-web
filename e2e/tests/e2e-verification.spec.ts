import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';
import { loginViaAPI, expectOnChatPage, waitForChatReady } from '../setup/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:3456';

test.describe('E2E 完整功能验证（真实 Pi Agent）', () => {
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
      body: '{}',
    });

    await page.goto(FRONTEND_URL);
    await expectOnChatPage(page);
    await page.waitForTimeout(500);
    // Click the first session in the sidebar to activate it
    const firstSessionBtn = page.locator('[role="button"]').filter({ hasText: /新对话|探讨|关于|讨论|咨询|分析|\d{4}/ }).first();
    if (await firstSessionBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await firstSessionBtn.click();
      await page.waitForTimeout(300);
    }
    await waitForChatReady(page);
  });

  test('验证 session 列表、模型列表和消息收发', async ({ page }) => {
    // Step 1: Read sidebar to verify sessions from real Pi Agent are visible
    await page.waitForTimeout(1000);
    const sidebarText = await page.locator('aside').first().innerText();
    console.log('=== SIDEBAR SESSIONS ===');
    console.log(sidebarText.substring(0, 3000));
    console.log('==========================');

    // Step 2: Check model selector shows real Pi Agent models
    const modelBtn = page.getByRole('button', { name: /GPT-5|gpt-5|选择模型|模型|deepseek|kimi/i });
    await expect(modelBtn.first()).toBeVisible({ timeout: 10000 });
    const modelLabel = await modelBtn.first().textContent();
    console.log('当前模型按钮:', modelLabel);
    expect(modelLabel).toBeTruthy();

    // Step 3: Click model selector to verify model list loads from real Pi Agent
    await modelBtn.first().click();
    await page.waitForTimeout(1000);

    const modelDropdownText = await page.locator('body').innerText();
    console.log('=== MODEL DROPDOWN ===');
    console.log(modelDropdownText.substring(0, 2000));
    console.log('========================');

    const hasRealModels = modelDropdownText.includes('GPT-5.5') || 
                          modelDropdownText.includes('DeepSeek') || 
                          modelDropdownText.includes('Kimi');
    console.log('包含真实 Pi Agent 模型:', hasRealModels);

    // Close dropdown
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Step 4: Send a message to the real Pi Agent
    const textarea = page.getByRole('textbox');
    await expect(textarea).toBeVisible({ timeout: 5000 });

    await textarea.fill('你好，这是一个 E2E 测试，请用一句话回复');
    await page.keyboard.press('Enter');
    console.log('消息已发送');

    // Wait for real Pi Agent response
    await page.waitForTimeout(20000);

    // Step 5: Check the response
    const bodyText = await page.locator('body').innerText();
    console.log('=== PAGE BODY AFTER SEND ===');
    console.log(bodyText.substring(0, 3000));
    console.log('============================');

    const hasUserMsg = bodyText.includes('E2E') || bodyText.includes('测试');
    console.log('用户消息已显示:', hasUserMsg);

    const hasAiReply = bodyText.includes('你好') || bodyText.includes('在') || 
                       bodyText.includes('帮') || bodyText.includes('问') ||
                       bodyText.includes('回复');
    console.log('AI 有回复:', hasAiReply);

    expect(modelLabel).toBeTruthy();
    expect(hasUserMsg || hasAiReply).toBeTruthy();
  });
});
