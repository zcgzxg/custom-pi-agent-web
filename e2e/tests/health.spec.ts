import { fileURLToPath } from 'url';
import path from 'path';
import { test, expect } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * 健康检查 E2E 测试
 * 验证 GET /api/health 端点
 */
test.describe('Health Check', () => {
  test('GET /api/health 返回 200 和健康状态', async ({ request }) => {
    const response = await request.get('/api/health');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('status', 'ok');
    expect(body).toHaveProperty('timestamp');
    expect(body).toHaveProperty('uptime');
    expect(typeof body.uptime).toBe('number');
  });
});
