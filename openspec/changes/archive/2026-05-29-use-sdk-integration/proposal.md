## Why

当前后端使用 MockPiAdapter（模拟数据）和 CLI spawn 方式（通过子进程调用 `pi` 命令）来连接 Pi Agent。CLI spawn 方式每次对话都启动新进程，性能差且无法保持会话状态。Pi Agent 官方提供的 `@earendil-works/pi-coding-agent` SDK 可直接在 Node.js 中调用，无需子进程，性能更好且功能更完整。

## What Changes

- 将 Pi Agent 集成方式从 CLI spawn 改为直接使用 `@earendil-works/pi-coding-agent` SDK
- 在 `server/adapters/pi/sdk-adapter.ts` 中实现基于 SDK 的 RealSdkAdapter
- 使用 `AgentSession` 类进行会话管理和流式对话
- 使用 `ModelRegistry` 获取可用模型列表
- 将 server/index.ts 中的适配器从 MockPiAdapter 切换为基于 SDK 的 RealSdkAdapter
- 移除 CLI spawn 相关的子进程管理代码

## Capabilities

### New Capabilities
- `sdk-pi-integration`: 使用 @earendil-works/pi-coding-agent SDK 直接与 Pi Agent 交互，支持 AgentSession 会话管理、流式事件订阅、模型管理和错误处理

### Modified Capabilities
- `agent-chat-runtime`: 底层 Pi Agent 集成方式从 CLI 改为 SDK，但前端 API 契约保持不变（符合现有 spec 要求）

## Impact

- **受影响代码**: `server/adapters/pi/sdk-adapter.ts`, `server/index.ts`
- **新增依赖**: `@earendil-works/pi-coding-agent` (npm 包，已全局安装)
- **影响 API**: 后端 API 契约不变，仅内部实现方式改变
- **性能**: 消除子进程启动开销，响应速度更快
