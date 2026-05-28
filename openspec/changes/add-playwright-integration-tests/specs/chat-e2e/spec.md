## ADDED Requirements

### Requirement: Playwright 测试 SHALL 验证消息发送和流式输出
E2E 测试 SHALL 验证用户可以发送消息并接收流式响应。

#### Scenario: 发送消息成功
- **WHEN** 用户在输入框中输入文本并点击发送
- **THEN** 用户消息显示在聊天区域，状态标记为已发送

#### Scenario: 流式输出正确渲染
- **WHEN** 用户发送消息后收到流式响应
- **THEN** 助手的回复以流式方式逐段显示在聊天区域，最终完整渲染

#### Scenario: Markdown 内容正确渲染
- **WHEN** 助手的流式响应包含 Markdown 格式内容
- **THEN** Markdown 被正确渲染为 HTML，代码块带有语法高亮

### Requirement: Playwright 测试 SHALL 验证 Abort 中止功能
E2E 测试 SHALL 验证用户可以在流式输出过程中中止生成。

#### Scenario: 中止流式输出成功
- **WHEN** 用户在流式输出过程中点击"停止"按钮
- **THEN** 流式输出立即停止，助手消息标记为不完整状态

#### Scenario: 中止后可以继续发送
- **WHEN** 用户中止流式输出后再次发送消息
- **THEN** 新消息正常发送并接收流式响应

### Requirement: Playwright 测试 SHALL 验证聊天页面基本交互
E2E 测试 SHALL 验证聊天页面的基本可用性。

#### Scenario: 聊天页面加载成功
- **WHEN** 已认证用户进入聊天页面
- **THEN** 页面包含会话侧边栏、聊天消息区域、输入框、发送按钮和模型选择器

#### Scenario: 输入框支持 Enter 发送
- **WHEN** 用户在输入框中输入文本并按下 Enter 键
- **THEN** 消息被发送，等同于点击发送按钮

#### Scenario: 空消息无法发送
- **WHEN** 用户尝试发送空消息（输入框无内容）
- **THEN** 发送按钮处于禁用状态或消息不会被提交
