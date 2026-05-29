## ADDED Requirements

### Requirement: Playwright 测试 SHALL 验证模型列表加载
E2E 测试 SHALL 验证模型列表从后端正确加载并显示。

#### Scenario: 模型列表加载成功
- **WHEN** 用户点击模型选择器
- **THEN** 显示从后端获取的可用模型列表

#### Scenario: 默认模型被标记
- **WHEN** 模型列表加载完成
- **THEN** 当前会话的默认模型被高亮或标记为已选中

### Requirement: Playwright 测试 SHALL 验证模型切换功能
E2E 测试 SHALL 验证用户可以切换到不同的 AI 模型。

#### Scenario: 切换模型成功
- **WHEN** 用户从模型选择器中选择一个不同的模型
- **THEN** 模型选择器显示新选中的模型，后续对话使用新模型

#### Scenario: 切换模型后会话状态保持
- **WHEN** 用户切换模型
- **THEN** 当前会话的历史消息不被清除，仅影响后续对话
