## Why

在 `pi-agent-data-source` 变更中，我们将模型列表、会话列表等数据从硬编码改为从后端 API 获取。这改变了系统的数据流和初始状态行为：

1. **初始状态变化**：Store 的初始状态从包含硬编码数据变为空数组
2. **异步加载**：组件需要在挂载时调用 API 获取数据，引入了加载状态
3. **后端改造**：MockPiAdapter 从配置文件读取数据，不再使用内存中的硬编码数据

这些变化会影响现有的单元测试和 E2E 测试，因为测试可能依赖于旧的数据结构或同步的数据可用性。需要更新测试以反映新的数据流和确保测试在新的架构下仍然可靠。

## What Changes

- **更新 E2E 测试**：
  - 修改 `e2e/tests/models.spec.ts`：添加等待模型列表加载的逻辑
  - 修改 `e2e/tests/sessions.spec.ts`：处理初始空会话列表的情况
  - 更新测试以处理异步加载状态和空数据场景

- **更新单元测试**（如需要）：
  - 检查并更新 `server/__tests__/` 下的后端单元测试
  - 确保 MockPiAdapter 的新行为被正确测试

- **添加新的测试用例**：
  - 测试空列表状态的 UI 表现
  - 测试加载状态的显示
  - 测试 API 错误处理

## Capabilities

### New Capabilities
- `empty-state-testing`: 测试空列表和加载状态的 UI 组件行为
- `api-integration-testing`: 验证前后端 API 集成和数据流

### Modified Capabilities
- `session-management`: 会话管理测试需要适配新的初始空状态
- `model-management`: 模型管理测试需要适配异步加载模式

## Impact

- **测试文件**：
  - `e2e/tests/models.spec.ts`
  - `e2e/tests/sessions.spec.ts`
  - `server/__tests__/adapter-error-mapping.test.ts`（可能需要更新）
  
- **测试行为变化**：
  - 测试需要在数据加载后断言，而不是立即断言
  - 需要处理初始空状态的场景
  - 需要验证加载指示器的显示

- **测试可靠性**：
  - 添加适当的等待机制（waitFor）
  - 确保测试不依赖于硬编码的初始数据
