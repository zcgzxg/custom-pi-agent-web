## Context

当前系统存在多处硬编码数据，导致数据不一致和维护困难：

1. **前端 Store 层硬编码** (`src/stores/modelStore.ts` 第 19-38 行, `src/stores/sessionStore.ts` 第 34-56 行)
2. **前端 Hooks 层硬编码** (`src/hooks/useModels.ts` 第 8-51 行, `src/hooks/useSessions.ts` 第 11-40 行)  
3. **后端 Mock Adapter 硬编码** (`server/adapters/pi/mock-adapter.ts` 第 43-57 行)

这些数据应该统一从 Pi Agent 获取，但目前各层级都有自己的硬编码数据源。

**后端 API 架构**：
- `/api/models` → `adapter.getModels()` → 目前返回 `MOCK_MODELS` 硬编码数组
- `/api/sessions` → `adapter.listSessions()` → 目前返回内存中的模拟数据
- `/api/commands` → `adapter.getCommands()` → 目前返回 `MOCK_COMMANDS` 硬编码数组

**前端数据流**：
- `useModels()` → 调用本地 `fetchModels()` → 返回硬编码数据（未调用真实 API）
- `useSessions()` → 调用本地 `fetchSessions()` → 返回硬编码数据（未调用真实 API）

## Goals / Non-Goals

**Goals:**
- 移除所有层级的硬编码模型列表、会话列表、命令列表数据
- 前端 Store 和 Hooks 改为调用后端 `/api/*` 接口获取数据
- 后端 Mock Adapter 提供可配置的数据或从文件读取
- 确保数据单一来源：Pi Agent → 后端 → 前端

**Non-Goals:**
- 实现真实的 Pi Agent SDK/RPC 适配器（超出本变更范围）
- 修改 Pi Agent 本身的行为
- 添加新的 UI 功能或改变用户交互流程
- 优化性能或添加缓存层

## Decisions

### 决策 1：前端 Hooks 改为调用后端 API
**选择**：`useModels.ts` 和 `useSessions.ts` 中的 `fetchModels` 和 `fetchSessions` 函数改为调用 `/api/models` 和 `/api/sessions`

**理由**：
- 后端已存在正确的 API 端点和路由实现
- 保持前后端职责分离，前端只负责展示
- 可以利用后端的数据转换和错误处理

**替代方案**：
- 在前端直接调用 Pi Agent（ rejected：会暴露敏感信息，违反架构设计）
- 保持前端硬编码（ rejected：无法解决数据不一致问题）

### 决策 2：前端 Store 初始状态设为空数组
**选择**：`modelStore.ts` 和 `sessionStore.ts` 的 `models` 和 `sessions` 初始值为 `[]`

**理由**：
- 数据应该完全从 API 获取，避免初始状态与真实数据不一致
- 配合 React Query 的加载状态，UI 可以显示加载指示器

**替代方案**：
- 保留默认数据直到 API 返回（ rejected：可能造成闪烁和用户体验问题）

### 决策 3：Mock Adapter 从配置文件读取数据
**选择**：`MockPiAdapter` 的 `MOCK_MODELS` 和 `MOCK_COMMANDS` 改为从 JSON 配置文件读取

**理由**：
- 便于测试不同场景（不同模型、不同命令）
- 配置与代码分离，非开发人员也能修改
- 为将来接入真实 Pi Agent 做准备

**替代方案**：
- 保持硬编码但改为与真实数据一致（ rejected：仍然难以维护）
- 使用环境变量（ rejected：不适合复杂数据结构）

### 决策 4：保持 Session 数据内存存储
**选择**：继续在后端内存中存储会话数据，但数据来源改为 API 调用而非硬编码

**理由**：
- 会话是动态创建的，不适合硬编码
- 当前架构设计就是如此（见 README "会话存储：当前使用内存存储"）
- 未来可扩展为数据库或 Redis

## Risks / Trade-offs

**风险 1：应用启动时数据为空**
- **表现**：应用刚打开时模型列表和会话列表可能短暂显示为空
- **缓解**：使用 React Query 的 `isLoading` 状态显示加载指示器；考虑添加骨架屏

**风险 2：Mock 数据与真实 Pi Agent 不一致**
- **表现**：开发时的 Mock 数据可能与生产环境 Pi Agent 返回的数据结构不同
- **缓解**：配置文件中的 Mock 数据应该基于真实 Pi Agent 的 API 文档；添加类型检查确保结构一致

**风险 3：API 调用失败时用户体验差**
- **表现**：如果后端服务不可用，前端无法显示任何数据
- **缓解**：添加错误处理和重试机制；显示友好的错误提示

**风险 4：改动范围大，可能影响现有功能**
- **表现**：修改多处文件可能引入回归问题
- **缓解**：保持现有 API 接口不变；修改是向后兼容的；添加 E2E 测试覆盖关键路径

## Migration Plan

### 阶段 1：后端 Mock Adapter 改造
1. 创建 `server/config/mock-data.json` 配置文件
2. 修改 `MockPiAdapter` 从配置文件读取 `MOCK_MODELS` 和 `MOCK_COMMANDS`
3. 删除 `seedSessions()` 中的硬编码会话数据，改为空数组

### 阶段 2：前端 Hooks 改造
1. 修改 `src/hooks/useModels.ts`：
   - `fetchModels` 改为调用 `/api/models`
   - 移除硬编码数据
2. 修改 `src/hooks/useSessions.ts`：
   - `fetchSessions` 改为调用 `/api/sessions`
   - 移除硬编码数据

### 阶段 3：前端 Store 清理
1. 修改 `src/stores/modelStore.ts`：
   - `models` 初始值改为 `[]`
   - 删除 `defaultModels` 数组
   - `selectedModelId` 初始值改为 `null`（等待 API 返回后设置默认值）
2. 修改 `src/stores/sessionStore.ts`：
   - `sessions` 初始值改为 `[]`
   - 删除硬编码的初始会话数据
   - `activeSessionId` 初始值改为 `null`

### 阶段 4：UI 适配
1. 添加加载状态处理（`isLoading`）
2. 添加空数据状态处理
3. 确保 ModelSelector、SessionList 等组件正确处理空数组

### 回滚策略
所有改动都是向后兼容的（API 接口不变），可以通过 git revert 回滚。

## Open Questions

1. **Mock 配置文件格式**：是否应该包含多种场景（如不同数量的模型、不同命令集）？
2. **默认值处理**：当 API 返回空模型列表时，前端应该如何处理？是否应该设置默认选中项？
3. **加载优化**：是否需要添加初始数据缓存或 SSR 来避免启动时的加载延迟？
