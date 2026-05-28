## ADDED Requirements

### Requirement: Playwright 测试 SHALL 验证文件选择和预览
E2E 测试 SHALL 验证用户可以选择文件并预览附件。

#### Scenario: 选择图片文件成功
- **WHEN** 用户通过文件选择器选择一张图片（PNG/JPG）
- **THEN** 图片显示在附件预览区域，带有文件名和大小信息

#### Scenario: 移除已选附件
- **WHEN** 用户点击已选附件的移除按钮
- **THEN** 附件从预览区域消失，输入框恢复原始状态

### Requirement: Playwright 测试 SHALL 验证附件上传
E2E 测试 SHALL 验证附件随消息一起上传到后端。

#### Scenario: 带附件的消息发送成功
- **WHEN** 用户选择附件后发送消息
- **THEN** 附件被上传到后端，消息包含附件引用

#### Scenario: 文件类型验证
- **WHEN** 用户尝试上传不支持的文件类型
- **THEN** 上传被拒绝，显示文件类型不支持的错误提示

#### Scenario: 文件大小限制
- **WHEN** 用户尝试上传超过 10MB 限制的文件
- **THEN** 上传被拒绝，显示文件大小超限的错误提示
