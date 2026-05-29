## ADDED Requirements

### Requirement: Playwright 测试 SHALL 验证登录认证流程
E2E 测试 SHALL 覆盖从登录页面到成功进入聊天页面的完整认证流程。

#### Scenario: 使用正确凭据登录成功
- **WHEN** 用户在登录页面输入正确的 Basic Auth 用户名和密码并提交
- **THEN** 页面跳转到聊天页面，认证状态被持久化

#### Scenario: 使用错误凭据登录失败
- **WHEN** 用户使用错误的用户名或密码提交登录表单
- **THEN** 页面停留在登录页面，显示认证失败错误信息

#### Scenario: 已认证用户直接访问聊天页面
- **WHEN** 已登录用户直接访问聊天页面 URL
- **THEN** 无需重新登录，直接进入聊天页面

#### Scenario: 未认证用户访问聊天页面被重定向
- **WHEN** 未登录用户直接访问聊天页面 URL
- **THEN** 页面重定向到登录页面

### Requirement: Playwright 测试 SHALL 验证登出功能
E2E 测试 SHALL 验证用户登出后认证状态被清除。

#### Scenario: 登出后认证状态清除
- **WHEN** 已登录用户执行登出操作
- **THEN** 页面重定向到登录页面，storageState 中的认证 token 被清除
