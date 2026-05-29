## Context

当前 custom-pi-agent-web 后端通过 `server/adapters/pi/sdk-adapter.ts` 使用 CLI spawn 方式调用 Pi Agent（`pi --print -p --mode json`）。每次对话都启动新的子进程，存在性能开销且无法保持会话状态。

Pi Agent 官方提供了 `@earendil-works/pi-coding-agent` npm 包（版本 0.75.5），已全局安装在 `/home/zxg/.bun/install/global/node_modules/@earendil-works/pi-coding-agent/`。该 SDK 提供了 `AgentSession` 类，支持：
- 流式事件订阅（`session.subscribe()`）
- 消息发送（`session.sendUserMessage()`）
- 模型管理（`session.setModel()`）
- 会话管理（`createAgentSession()`）
- 中止操作（`session.abort()`）

## Goals / Non-Goals

**Goals:**
- 消除 CLI spawn 的子进程启动开销
- 使用官方 SDK 直接与 Pi Agent 交互
- 保持前端 API 契约不变（符合现有 agent-chat-runtime spec 要求）
- 完整实现 PiAdapter 接口的所有方法

**Non-Goals:**
- 不修改前端代码或 API 路由
- 不改变 Basic Auth 认证机制
- 不实现 RealRpcAdapter（RPC 模式适配器）
- 不实现文件上传功能

## Decisions

### Decision 1: 使用 @earendil-works/pi-coding-agent SDK
**选择**: 使用官方 SDK 而非 CLI spawn 或 RPC 模式
**理由**: 
- SDK 是官方推荐的 Node.js 集成方式
- 无子进程开销，性能最佳
- 完整的 TypeScript 类型支持
- 功能最完整（支持 steer、followUp、compaction 等高级功能）

**备选方案考虑**:
- CLI spawn: 性能差，每次启动进程，不选
- RPC 模式: 需要管理进程生命周期，复杂度高于 SDK，不选

### Decision 2: 延迟加载 SDK
**选择**: 使用动态 `import()` 加载 SDK，而非启动时加载
**理由**:
- 避免构建时的依赖问题
- 支持 SDK 未安装时的优雅降级
- 减少冷启动时间

### Decision 3: 保留 PiAdapter 接口抽象
**选择**: 新实现继续实现 PiAdapter 接口，不改变接口定义
**理由**:
- 符合现有架构设计
- 前端 API 契约保持不变
- 未来可轻松切换其他适配器

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|----------|
| SDK 版本兼容性 | 锁定已安装的 0.75.5 版本，API 兼容 |
| SDK 未安装 | 动态加载，运行时检查并报错 |
| 流式事件处理 | 使用 `session.subscribe()` 监听，与 SDK 文档一致 |
| 模型列表获取 | 使用 `ModelRegistry.getAvailableModels()` |

## Migration Plan

1. 在 `sdk-adapter.ts` 中实现基于 SDK 的 RealSdkAdapter
2. 修改 `server/index.ts` 切换适配器
3. 测试所有 API 端点（models、sessions、chat）
4. 移除旧的 CLI spawn 代码（可选）

**回滚策略**: 在 `server/index.ts` 中切换回 MockPiAdapter

## Open Questions

- SDK 是否需要额外配置（如 API key 存储路径）？
- 是否需要支持多会话并行运行？
