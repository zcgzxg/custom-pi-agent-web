## 1. Mock Adapter 配置化改造

- [x] 1.1 创建 `server/config/mock-data.json` 配置文件，包含模型列表和命令列表
- [x] 1.2 修改 `server/adapters/pi/mock-adapter.ts` 第 43-49 行，将 `MOCK_MODELS` 改为从配置文件读取
- [x] 1.3 修改 `server/adapters/pi/mock-adapter.ts` 第 51-57 行，将 `MOCK_COMMANDS` 改为从配置文件读取
- [x] 1.4 修改 `server/adapters/pi/mock-adapter.ts` 第 73-143 行，移除 `seedSessions()` 中的硬编码会话数据

## 2. 前端 Hooks API 调用改造

- [x] 2.1 修改 `src/hooks/useModels.ts` 第 5-52 行，将 `fetchModels` 改为调用 `/api/models` 接口
- [x] 2.2 修改 `src/hooks/useSessions.ts` 第 6-41 行，将 `fetchSessions` 改为调用 `/api/sessions` 接口
- [x] 2.3 添加 API 调用错误处理和加载状态管理

## 3. 前端 Store 初始状态清理

- [x] 3.1 修改 `src/stores/modelStore.ts` 第 19-38 行，删除 `defaultModels` 硬编码数组
- [x] 3.2 修改 `src/stores/modelStore.ts` 第 41-42 行，将 `models` 初始值改为 `[]`，`selectedModelId` 改为 `null`
- [x] 3.3 修改 `src/stores/sessionStore.ts` 第 34-56 行，删除硬编码的初始会话数据
- [x] 3.4 修改 `src/stores/sessionStore.ts` 第 57 行，将 `activeSessionId` 初始值改为 `null`

## 4. UI 适配和加载状态

- [x] 4.1 修改 `src/components/models/ModelSelector.tsx`，添加空列表和加载状态处理
- [x] 4.2 修改 `src/components/sessions/SessionList.tsx`，添加空列表和加载状态处理
- [x] 4.3 在模型和会话列表为空时显示友好的提示信息（如"正在加载..."或"暂无数据"）

## 5. 验证和测试

- [x] 5.1 运行 `npm run typecheck` 确保类型检查通过
- [x] 5.2 运行 `npm run lint` 确保代码风格检查通过（注：修改的文件无错误，现有错误为项目预存在）
- [x] 5.3 启动开发服务器验证功能正常工作
- [x] 5.4 验证模型列表从后端 API 正确加载
- [x] 5.5 验证会话列表从后端 API 正确加载
