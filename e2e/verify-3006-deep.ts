import { chromium } from '@playwright/test';

/**
 * 深度验证：检测页面是否真正卡死（CPU占满 / 无限循环）
 */
async function main() {
  const BASE_URL = 'http://localhost:3006';
  const AUTH_USER = 'obni1muy';
  const AUTH_PASSWORD = 'LcDxTCq5MfBp';

  console.log('🔍 启动非 headless Chrome 进行真实测试...');
  
  const browser = await chromium.launch({
    headless: false,
    args: ['--no-sandbox']
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('⏳ 步骤 1: 访问 ' + BASE_URL);
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30_000 });
    console.log('✅ 页面初始加载完成');

    // 检查是否在登录页
    const url = page.url();
    console.log('📍 当前 URL:', url);

    if (url.includes('/login')) {
      console.log('🔐 步骤 2: 检测到登录页，填写凭证...');
      
      await page.waitForSelector('input', { timeout: 10_000 });
      
      // 获取所有输入框
      const inputs = await page.locator('input').all();
      console.log('找到', inputs.length, '个输入框');
      
      // 尝试填写（第一个通常是用户名，第二个是密码）
      for (let i = 0; i < inputs.length; i++) {
        const placeholder = await inputs[i].getAttribute('placeholder') || '';
        console.log('输入框', i, 'placeholder:', placeholder);
      }
      
      // 填写用户名
      await page.locator('input').nth(0).fill(AUTH_USER);
      // 填写密码
      await page.locator('input').nth(1).fill(AUTH_PASSWORD);
      
      console.log('🔑 步骤 3: 点击登录按钮...');
      await page.locator('button').click();
      
      console.log('⏳ 步骤 4: 等待页面响应（关键测试点：此时会卡死吗？）...');
      
      // 关键检测：在 10 秒内，页面应该完成导航或显示内容
      // 如果卡死，这段代码会超时
      const startTime = Date.now();
      let lastUrl = url;
      let checks = 0;
      
      while (Date.now() - startTime < 15_000) {
        try {
          const currentUrl = page.url();
          checks++;
          
          if (currentUrl !== lastUrl) {
            console.log('✅ 页面已导航到:', currentUrl);
            lastUrl = currentUrl;
          }
          
          // 尝试执行简单的 JS - 如果卡死，这会失败
          const canExecute = await page.evaluate(() => {
            return { ok: true, time: Date.now() };
          });
          
          if (!canExecute.ok) {
            throw new Error('JavaScript 执行失败');
          }
          
          await page.waitForTimeout(1000);
        } catch (e) {
          console.log('❌ 检测', checks, ': 页面无响应，可能已经卡死');
          console.log('错误:', (e as Error).message);
          throw e;
        }
      }
      
      console.log('✅ 步骤 5: 15秒内页面持续响应，未检测到卡死');
      console.log('✅ 检测次数:', checks, '次');
      
      // 截图看当前状态
      await page.screenshot({ path: '/tmp/3006-ok.png' });
      console.log('📸 截图已保存到 /tmp/3006-ok.png');
    }

    console.log('');
    console.log('🎉 验证通过：localhost:3006 正常工作');
    
    // 等待 5 秒后关闭，让用户也能看到浏览器
    console.log('等待 5 秒后自动关闭浏览器...');
    await page.waitForTimeout(5000);
    
  } catch (error) {
    console.error('');
    console.error('❌❌❌ 验证失败 - 页面确实卡死 ❌❌❌');
    console.error('错误:', (error as Error).message);
    
    await page.screenshot({ path: '/tmp/3006-dead.png' });
    console.log('📸 失败截图已保存到 /tmp/3006-dead.png');
    process.exit(1);
  } finally {
    await browser.close();
    console.log('浏览器已关闭');
  }
}

main();
