## ADDED Requirements

### Requirement: Playwright 测试 SHALL 验证命令选择器触发
E2E 测试 SHALL 验证用户可以通过输入 `/` 触发命令选择器。

#### Scenario: 输入斜杠触发命令选择器
- **WHEN** 用户在输入框中输入 `/` 字符
- **THEN** 命令选择器弹出，显示从后端获取的可用命令列表

#### Scenario: 命令列表正确显示
- **WHEN** 命令选择器弹出
- **THEN** 每个命令显示名称、描述和分类信息

### Requirement: Playwright 测试 SHALL 验证命令选择和插入
E2E 测试 SHALL 验证用户可以选择并插入命令到输入框。

#### Scenario: 鼠标点击选择命令
- **WHEN** 用户点击命令选择器中的某个命令
- **THEN** 命令被插入到输入框中，命令选择器关闭

#### Scenario: 键盘导航选择命令
- **WHEN** 用户使用键盘上下键导航命令列表并按 Enter 确认
- **THEN** 选中的命令被插入到输入框中

#### Scenario: 命令搜索过滤
- **WHEN** 用户在输入 `/` 后继续输入文字
- **THEN** 命令列表根据输入文字进行过滤，只显示匹配的命令
