## 1. Playwright 基础设施搭建

- [x] 1.1 安装 `@playwright/test` 和 `playwright` 作为 devDependencies
- [x] 1.2 执行 `npx playwright install --with-deps chromium` 下载 Chromium 浏览器
- [x] 1.3 创建 `e2e/playwright.config.ts` 配置文件（Chromium、超时、globalSetup、测试目录）
- [x] 1.4 创建 `e2e/tests/`、`e2e/setup/`、`e2e/fixtures/` 目录结构
- [x] 1.5 在 `package.json` 中添加 `test:e2e`、`test:e2e:ui`、`test:e2e:headed` 脚本命令
- [x] 1.6 创建 `e2e/fixtures/test-image.png` 测试用图片文件

## 2. 全局设置与认证基础设施

- [x] 2.1 创建 `e2e/setup/globalSetup.ts`，实现服务器检测和登录状态保存
- [x] 2.2 创建 `e2e/setup/auth.ts` 认证辅助函数（登录、登出、获取 token）
- [x] 2.3 配置 Playwright `storageState` 使所有测试复用登录状态
- [x] 2.4 验证 globalSetup 在服务器未运行时给出清晰的错误提示

## 3. 健康检查测试

- [x] 3.1 创建 `e2e/tests/health.spec.ts`
- [x] 3.2 验证 `GET /api/health` 端点返回 200 和健康状态

## 4. 认证流程测试 (auth-e2e)

- [x] 4.1 创建 `e2e/tests/auth.spec.ts`
- [x] 4.2 测试正确凭据登录成功并跳转到聊天页面
- [x] 4.3 测试错误凭据登录失败并显示错误信息
- [x] 4.4 测试已认证用户直接访问聊天页面无需重新登录
- [x] 4.5 测试未认证用户访问聊天页面被重定向到登录页
- [x] 4.6 测试登出后认证状态清除并重定向到登录页

## 5. 会话管理测试 (session-e2e)

- [x] 5.1 创建 `e2e/tests/sessions.spec.ts`
- [x] 5.2 测试创建新会话成功并出现在侧边栏
- [x] 5.3 测试点击会话列表项切换会话
- [x] 5.4 测试删除会话成功并从列表消失
- [x] 5.5 测试删除当前查看的会话后自动切换

## 6. 聊天交互测试 (chat-e2e)

- [x] 6.1 创建 `e2e/tests/chat.spec.ts`
- [x] 6.2 测试发送文本消息成功并显示在聊天区域
- [x] 6.3 测试流式输出正确渲染（等待完整响应）
- [x] 6.4 测试 Markdown 内容（代码块、列表、粗体）正确渲染
- [x] 6.5 测试点击"停止"按钮中止流式输出
- [x] 6.6 测试中止后可以继续发送新消息
- [x] 6.7 测试 Enter 键发送消息
- [x] 6.8 测试空消息无法发送

## 7. 模型管理测试 (model-e2e)

- [x] 7.1 创建 `e2e/tests/models.spec.ts`
- [x] 7.2 测试模型列表从后端加载并显示在选择器中
- [x] 7.3 测试点击选择不同模型后成功切换
- [x] 7.4 测试切换模型后会话历史不被清除

## 8. 命令选择器测试 (command-e2e)

- [x] 8.1 创建 `e2e/tests/commands.spec.ts`
- [x] 8.2 测试输入 `/` 触发命令选择器弹出
- [x] 8.3 测试命令列表显示名称、描述和分类
- [x] 8.4 测试点击命令选择器项后命令插入到输入框
- [x] 8.5 测试键盘上下键导航 + Enter 选择命令

## 9. 附件上传测试 (upload-e2e)

- [x] 9.1 创建 `e2e/tests/uploads.spec.ts`
- [x] 9.2 测试通过文件选择器选择图片并显示预览
- [x] 9.3 测试移除已选附件
- [x] 9.4 测试带附件的消息发送成功
- [x] 9.5 测试不支持的文件类型被拒绝

## 10. 测试验证与优化

- [x] 10.1 执行 `npm run test:e2e` 运行全部测试
- [x] 10.2 修复所有失败的测试用例
- [x] 10.3 确认所有测试在 headless Chromium 模式下通过
- [x] 10.4 添加 `.gitignore` 规则排除 `e2e/test-results/` 和 `playwright-report/`
- [x] 10.5 更新 README.md，添加 E2E 测试相关命令说明
