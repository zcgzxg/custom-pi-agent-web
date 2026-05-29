## Why

当前项目仅有单元测试（Vitest + jsdom），缺少端到端的集成测试来验证浏览器与后端网关之间的完整交互链路。用户希望通过 Playwright 集成测试连接本地 Pi Agent，确保所有功能（认证、会话管理、聊天流式输出、模型切换、命令选择器、附件上传等）在真实浏览器环境中正常工作。

## What Changes

- 添加 Playwright 作为 E2E 测试框架，配置 Chromium 浏览器测试环境
- 创建集成测试套件，覆盖核心用户流程：
  - 登录认证（Basic Auth）
  - 会话 CRUD（创建、切换、删除）
  - 聊天消息发送与流式输出
  - 模型列表获取与切换
  - 命令选择器功能
  - 附件上传功能
  - Abort 中止功能
  - 健康检查端点
- 添加 Playwright 配置文件（playwright.config.ts）
- 添加 E2E 测试脚本命令到 package.json
- 测试将连接本地运行的服务器（MockPiAdapter 模式），后续可扩展到真实 Pi Agent

## Capabilities

### New Capabilities
- `e2e-testing`: Playwright 端到端测试基础设施，包括配置、测试运行脚本、测试环境设置
- `auth-e2e`: 登录认证流程的 E2E 测试覆盖
- `session-e2e`: 会话管理（创建、切换、删除）的 E2E 测试覆盖
- `chat-e2e`: 聊天交互（发送消息、流式输出、中止）的 E2E 测试覆盖
- `model-e2e`: 模型列表获取与切换的 E2E 测试覆盖
- `command-e2e`: 斜杠命令选择器的 E2E 测试覆盖
- `upload-e2e`: 附件上传功能的 E2E 测试覆盖

### Modified Capabilities
<!-- 现有规范无需修改，仅添加新的测试能力 -->

## Impact

- **新增依赖**: `@playwright/test`、`playwright` 作为 devDependencies
- **新增目录**: `e2e/` 存放 Playwright 测试文件
- **新增配置**: `playwright.config.ts`
- **package.json**: 新增 `test:e2e`、`test:e2e:ui` 等脚本命令
- **CI/CD**: 未来可扩展到 CI 流水线（当前仅本地运行）
- **不影响**: 现有 Vitest 单元测试保持不变，可并行运行
