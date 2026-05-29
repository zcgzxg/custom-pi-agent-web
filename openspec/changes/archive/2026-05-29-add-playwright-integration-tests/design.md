## Context

项目使用 React 18 + TypeScript 前端（Vite）和 Fastify 后端网关，通过 Pi Adapter 接口抽象与 Pi Agent 的交互。当前使用 MockPiAdapter 进行开发测试。已有 Vitest 单元测试，但缺少浏览器级别的端到端集成测试。

后端暴露的 API 端点：
- `GET /api/health` - 健康检查（公开）
- `POST /api/auth/login` / `POST /api/auth/logout` - 认证
- `GET /api/sessions` / `POST /api/sessions` / `PATCH /api/sessions/:id` / `DELETE /api/sessions/:id` - 会话管理
- `POST /api/chat/prompt` - 发送消息（SSE 流式）
- `POST /api/chat/abort` - 中止
- `GET /api/models` / `POST /api/models/:modelId/switch` - 模型管理
- `GET /api/commands` - 命令列表
- `POST /api/uploads` - 文件上传
- `GET /api/stats/:sessionId` - Token 统计

## Goals / Non-Goals

**Goals:**
- 在真实浏览器环境中验证所有核心用户流程
- 测试通过 Playwright 与本地后端网关交互（先 MockPiAdapter，后扩展到真实 Pi Agent）
- 提供可重复、可并行运行的 E2E 测试基础设施
- 测试覆盖认证、会话 CRUD、聊天流式输出、模型切换、命令选择器、附件上传
- 集成测试与现有 Vitest 单元测试互不干扰，可并行运行

**Non-Goals:**
- 不替换现有 Vitest 单元测试
- 不测试 Pi Agent SDK/RPC 适配器本身（这是适配器单元测试的职责）
- 不在此阶段集成 CI/CD 流水线
- 不测试第三方依赖（React、Fastify 等）的内部行为

## Decisions

1. **使用 Playwright 而非 Cypress/Puppeteer**
   - Playwright 提供原生 SSE 支持、多浏览器支持、内置等待机制
   - 与现有 Node.js 项目生态兼容
   - 支持组件级和端到端测试

2. **测试端口策略：复用后端 PORT（3000），前端通过 Playwright 直接导航到 Vite 开发服务器或构建后的静态文件**
   - 开发模式：Playwright 连接 Vite dev server（5173）→ 后端（3000）
   - 生产模式：Playwright 连接构建后的 Fastify 静态文件服务
   - 优先使用开发模式进行测试，支持 HMR 调试

3. **认证处理：使用 Playwright 的 `storageState` 持久化登录状态**
   - 在 `globalSetup` 中完成一次登录，保存认证状态
   - 所有测试复用该状态，避免重复登录
   - 需要测试认证流程的用例单独处理

4. **MockPiAdapter 优先，真实 Pi Agent 可选**
   - 默认测试使用 MockPiAdapter，确保可重复性和快速执行
   - 通过环境变量 `E2E_USE_REAL_PI=1` 切换到真实 Pi Agent
   - 两种模式的测试用例结构相同，仅适配器不同

5. **测试目录结构**
   ```
   e2e/
   ├── playwright.config.ts      # Playwright 配置
   ├── setup/                    # 全局设置
   │   ├── globalSetup.ts        # 登录、服务器启动
   │   └── auth.ts               # 认证辅助函数
   ├── tests/                    # 测试文件
   │   ├── health.spec.ts        # 健康检查
   │   ├── auth.spec.ts          # 认证流程
   │   ├── sessions.spec.ts      # 会话管理
   │   ├── chat.spec.ts          # 聊天交互
   │   ├── models.spec.ts        # 模型管理
   │   ├── commands.spec.ts      # 命令选择器
   │   └── uploads.spec.ts       # 附件上传
   └── fixtures/                 # 测试数据
       └── test-image.png        # 测试用图片
   ```

6. **流式输出测试策略**
   - 使用 Playwright 的 `waitForResponse` 和 `waitForEvent` 监控 SSE 事件
   - 验证流式内容最终完整渲染到页面
   - 设置合理的超时（30s）以应对 Mock 适配器的随机延迟

## Risks / Trade-offs

| 风险 | 缓解措施 |
|---|---|
| MockPiAdapter 行为与真实 Pi Agent 不一致 | 提供 `E2E_USE_REAL_PI` 环境变量，允许切换 |
| 测试执行速度慢（浏览器启动） | 使用 `playwright.config.ts` 中的 `workers` 和 `shard` 并行化 |
| 流式输出测试可能不稳定 | 使用显式等待而非固定超时，设置合理的重试策略 |
| 基本认证状态过期 | `storageState` 设置较长的有效期，测试前验证有效性 |
| 测试环境依赖服务器运行 | `globalSetup` 自动启动/检测服务器，失败时给出清晰提示 |

## Migration Plan

1. 安装 Playwright 依赖
2. 创建 `e2e/` 目录结构和配置文件
3. 编写 `globalSetup` 实现自动登录
4. 按 spec 逐个编写测试文件
5. 运行 `npx playwright test` 验证所有测试通过
6. 未来：集成到 CI/CD 流水线

## Open Questions

1. 是否需要在 CI 环境中运行 E2E 测试？（当前假设仅本地运行）
2. 真实 Pi Agent 的连接方式（SDK vs RPC）？（待 RealSdkAdapter 实现后决定）
