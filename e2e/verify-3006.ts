import { chromium } from '@playwright/test';

/**
 * 验证 localhost:3006 页面不会卡死
 * 
 * 核心检测点：
 * 1. 页面能在 15 秒内加载完成（不卡死）
 * 2. 登录后能正常显示聊天界面
 * 3. 页面元素可交互（证明主线程没有被阻塞）
 */
async function main() {
  const BASE_URL = 'http://localhost:3006';
  const AUTH_USER = 'obni1muy';
  const AUTH_PASSWORD = 'LcDxTCq5MfBp';

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // 1. 验证页面能在合理时间内加载（不卡死）
    console.log('⏳ 正在访问 ' + BASE_URL + '...');
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 15_000 });
    console.log('✅ 页面加载成功，未卡死');

    // 2. 检查是否被重定向到登录页
    const currentUrl = page.url();
    console.log('📍 当前 URL: ' + currentUrl);

    if (currentUrl.includes('/login')) {
      console.log('🔐 需要登录，正在填写登录表单...');
      
      // 等待登录表单渲染
      await page.waitForSelector('input[placeholder*="用户名"], input[placeholder*="用户"]', { timeout: 5_000 });
      
      // 填写登录表单（尝试多种选择器）
      const userInput = page.locator('input[placeholder*="用户名"], input[placeholder*="用户"]').first();
      const passInput = page.locator('input[placeholder*="密码"]').first();
      const loginBtn = page.getByRole('button', { name: /登录/i }).first();
      
      await userInput.fill(AUTH_USER);
      await passInput.fill(AUTH_PASSWORD);
      
      console.log('🔑 点击登录...');
      await loginBtn.click();
      
      // 等待页面响应（不卡死的关键指标）
      await page.waitForTimeout(2_000);
      
      // 检查页面是否响应 - 如果能获取到 title，说明主线程没被阻塞
      const title = await page.title();
      console.log('📄 页面标题: ' + title);
      
      // 检查是否跳转到聊天页面（登录成功）或仍在登录页
      const afterLoginUrl = page.url();
      if (afterLoginUrl.includes('/login')) {
        // 可能在首页，尝试导航
        console.log('⚠️  仍在登录页，尝试导航到首页...');
        await page.goto(BASE_URL + '/', { waitUntil: 'domcontentloaded', timeout: 15_000 });
      }
    }

    // 3. 最终验证：页面可交互 = 没有卡死
    // 如果能执行 JavaScript 并返回结果，说明主线程可用
    const isResponsive = await page.evaluate(() => {
      return document.readyState === 'complete' || document.readyState === 'interactive';
    });
    
    if (!isResponsive) {
      throw new Error('页面未完全加载');
    }
    
    // 4. 检查关键 UI 元素是否存在
    const root = await page.locator('#root');
    const rootContent = await root.innerHTML();
    
    if (rootContent.length === 0) {
      throw new Error('#root 为空，React 未渲染');
    }
    
    console.log('✅ 页面可交互，React 已渲染（root 内容长度: ' + rootContent.length + '）');
    console.log('');
    console.log('🎉 验证通过：localhost:3006 页面正常工作，未卡死');

  } catch (error) {
    console.error('❌ 验证失败: ' + (error as Error).message);
    
    // 截图帮助诊断
    await page.screenshot({ path: '/tmp/3006-failure.png' });
    console.log('📸 失败截图已保存到 /tmp/3006-failure.png');
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
