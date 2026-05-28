## Why

当前系统中模型列表、会话列表等核心数据存在多处硬编码（`src/stores/modelStore.ts`、`src/hooks/useModels.ts`、`src/stores/sessionStore.ts`、`src/hooks/useSessions.ts`、`server/adapters/pi/mock-adapter.ts`），这些数据应该统一从 Pi Agent 获取，而不是在各个层级自行编造。这导致数据不一致、维护困难，且无法反映 Pi Agent 的真实能力。

## What Changes

- **移除前端硬编码数据**：
  - `src/stores/modelStore.ts` 第 19-38 行：删除 `defaultModels` 硬编码数组
  - `src/hooks/useModels.ts` 第 6-51 行：删除 `fetchModels` 中的硬编码数据，改为调用真实 API
  - `src/stores/sessionStore.ts` 第 34-56 行：删除初始状态的硬编码会话数据
  - `src/hooks/useSessions.ts` 第 6-40 行：删除 `fetchSessions` 中的硬编码数据，改为调用真实 API

- **修改 Mock Adapter**：
  - `server/adapters/pi/mock-adapter.ts` 第 43-57 行：将 `MOCK_MODELS` 和 `MOCK_COMMANDS` 改为从配置读取或提供更贴近真实 Pi Agent 的模拟

- **前端数据获取改造**：
  - `useModels.ts` 和 `useSessions.ts` 改为调用 `/api/models` 和 `/api/sessions` 接口
  - Store 的初始状态改为空数组，数据完全依赖 API 获取

## Capabilities

### New Capabilities
- `pi-agent-data-source`: 统一从 Pi Agent 获取模型列表、会话列表、命令列表等数据，消除各层级的硬编码数据

### Modified Capabilities
- `sessions`: 会话列表数据来源从本地硬编码改为从 Pi Agent 获取
- `agent-chat-runtime`: 模型列表数据来源从本地硬编码改为从 Pi Agent 获取

## Impact

- **前端 Store 和 Hooks**：移除所有硬编码数据，改为从后端 API 获取
- **后端 Adapter**：MockPiAdapter 需要提供更真实的模拟数据或从配置读取
- **数据一致性**：所有数据统一来源于 Pi Agent，避免多处数据源不一致
- **用户体验**：应用启动时会话列表和模型列表初始为空，需要从 API 加载
