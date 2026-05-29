# AGENTS.md

## E2E 测试规则

**E2E 测试禁止模拟，严禁 mock，必须用本地 Pi Agent 进行实际测试。**

所有端到端测试、功能验证、集成测试必须：
1. 连接真实本地 Pi Agent SDK（RealSdkAdapter），不得使用 MockPiAdapter 或任何模拟数据
2. 使用 Pi Agent 实际的 session 数据、模型配置、消息响应
3. 测试报告必须包含真实数据：实际 session 名称、实际默认模型 ID、实际 AI 回复内容

## 项目配置

- 后端端口: 3456
- 前端端口: 5173
- 认证: Basic Auth (user=obni1muy, password=LcDxTCq5MfBp)
- Pi Agent SDK: @earendil-works/pi-coding-agent
- Pi Agent 配置目录: ~/.pi/agent/
