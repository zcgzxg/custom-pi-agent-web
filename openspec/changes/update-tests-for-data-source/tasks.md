## 1. 更新 Models E2E 测试

- [ ] 1.1 修改 `e2e/tests/models.spec.ts`，添加等待模型列表加载的逻辑
- [ ] 1.2 添加测试用例：验证模型选择器显示加载状态
- [ ] 1.3 添加测试用例：验证空模型列表的显示
- [ ] 1.4 更新现有测试，使用 `waitForResponse` 等待 `/api/models` 响应

## 2. 更新 Sessions E2E 测试

- [ ] 2.1 修改 `e2e/tests/sessions.spec.ts`，处理初始空会话列表的情况
- [ ] 2.2 更新 "创建新会话" 测试，验证空状态后创建流程
- [ ] 2.3 添加测试用例：验证会话列表显示加载骨架屏
- [ ] 2.4 添加测试用例：验证空会话列表的 EmptyState 组件
- [ ] 2.5 使用 `waitForResponse` 等待 `/api/sessions` 响应

## 3. 更新 Backend 单元测试

- [ ] 3.1 检查 `server/__tests__/adapter-error-mapping.test.ts`，确认与新实现兼容
- [ ] 3.2 如需更新，修改测试以适配从配置文件读取数据的逻辑
- [ ] 3.3 确保 MockPiAdapter 测试不依赖硬编码数据

## 4. 验证测试环境

- [ ] 4.1 运行 `npm run test:e2e` 验证 E2E 测试通过
- [ ] 4.2 运行 `npm run test` 验证单元测试通过
- [ ] 4.3 检查 CI/CD 环境是否有配置文件
- [ ] 4.4 确保测试在 CI 环境中稳定运行

## 5. 文档更新

- [ ] 5.1 更新 `tasks.md`，标记所有任务为完成
- [ ] 5.2 更新 README（如需要），说明测试架构变化
