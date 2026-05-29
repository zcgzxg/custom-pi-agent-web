## 1. SDK 适配器实现

- [x] 1.1 创建 server/adapters/pi/sdk-adapter.ts，实现 RealSdkAdapter 类
- [x] 1.2 实现动态 SDK 加载（loadSdk 函数使用 import('@earendil-works/pi-coding-agent')）
- [x] 1.3 实现 prompt() 方法：使用 AgentSession.prompt() + subscribe() 实现流式对话
- [x] 1.4 实现 abort() 方法：调用 AgentSession.abort()
- [x] 1.5 实现 getModels() 方法：使用 ModelRegistry.getAvailable()
- [x] 1.6 实现 setModel() 方法：调用 AgentSession.setModel()
- [x] 1.7 实现 createSession() 方法：使用 createAgentSession() 创建新会话
- [x] 1.8 实现 listSessions() / switchSession() / deleteSession() 方法
- [x] 1.9 实现 normalizeError() 方法：映射 SDK 错误到 AppError

## 2. 配置集成

- [x] 2.1 修改 server/index.ts：将 MockPiAdapter 切换为 RealSdkAdapter
- [x] 2.2 确保 @earendil-works/pi-coding-agent 包可在项目中访问
- [x] 2.3 配置环境变量 PI_DEFAULT_MODEL（默认 deepseek-chat）

## 3. 测试验证

- [x] 3.1 验证 GET /api/models 返回真实 Pi Agent 模型列表
- [x] 3.2 验证 POST /api/sessions 创建会话成功
- [x] 3.3 验证 GET /api/sessions 返回会话列表
- [x] 3.4 验证 POST /api/sessions/:id/chat 流式响应正常
- [x] 3.5 验证流式响应包含 text_delta 事件和 complete 事件
- [x] 3.6 运行 tsc 类型检查，确保无类型错误
- [x] 3.7 验证前端页面正确显示模型列表、会话列表和聊天响应

## 4. 代码清理

- [x] 4.1 移除旧的 CLI spawn 相关代码（execPiCommand、execPiCommandText）
- [x] 4.2 更新 README.md 反映新的 SDK 集成方式
- [x] 4.3 确保 lsp_diagnostics 在所有修改的文件上无错误
