## ADDED Requirements

### Requirement: Playwright 测试 SHALL 验证会话创建功能
E2E 测试 SHALL 验证用户可以通过 UI 创建新会话。

#### Scenario: 创建新会话成功
- **WHEN** 用户点击"新建会话"按钮
- **THEN** 新会话出现在会话列表中，聊天页面切换到该会话

#### Scenario: 新会话标题自动生成
- **WHEN** 新会话被创建
- **THEN** 会话列表显示自动生成的会话标题

### Requirement: Playwright 测试 SHALL 验证会话切换功能
E2E 测试 SHALL 验证用户可以在不同会话之间切换。

#### Scenario: 切换会话成功
- **WHEN** 用户点击会话列表中的已有会话
- **THEN** 聊天页面显示该会话的历史消息

### Requirement: Playwright 测试 SHALL 验证会话删除功能
E2E 测试 SHALL 验证用户可以删除不再需要的会话。

#### Scenario: 删除会话成功
- **WHEN** 用户在会话列表中对某个会话执行删除操作并确认
- **THEN** 该会话从会话列表中消失

#### Scenario: 删除当前会话后自动切换
- **WHEN** 用户删除当前正在查看的会话
- **THEN** 页面自动切换到另一个会话或创建新会话

### Requirement: Playwright 测试 SHALL 验证会话列表加载
E2E 测试 SHALL 验证会话列表正确加载并显示。

#### Scenario: 会话列表正确显示
- **WHEN** 用户进入聊天页面
- **THEN** 侧边栏显示所有已有会话，按时间倒序排列
