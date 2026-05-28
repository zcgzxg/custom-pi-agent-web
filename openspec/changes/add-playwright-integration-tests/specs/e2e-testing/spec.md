## ADDED Requirements

### Requirement: Playwright 测试基础设施 SHALL 就绪
项目 SHALL 配置 Playwright 作为端到端测试框架，包括完整的配置文件、测试目录结构和 npm 脚本命令。

#### Scenario: Playwright 安装完成
- **WHEN** 执行 `npm install --save-dev @playwright/test` 和 `npx playwright install`
- **THEN** Playwright 依赖被添加到 devDependencies，Chromium 浏览器下载完成

#### Scenario: Playwright 配置文件存在
- **WHEN** 检查 `e2e/playwright.config.ts` 文件
- **THEN** 文件包含正确的测试目录（`tests/`）、超时设置、浏览器配置（Chromium）和 `globalSetup` 路径

#### Scenario: npm 脚本命令可用
- **WHEN** 执行 `npm run test:e2e`
- **THEN** Playwright 测试在 headless 模式下运行所有 `e2e/tests/*.spec.ts` 文件

### Requirement: 测试目录结构 SHALL 规范化
E2E 测试文件 SHALL 遵循统一的目录结构和命名约定。

#### Scenario: 目录结构正确
- **WHEN** 检查 `e2e/` 目录
- **THEN** 包含 `e2e/playwright.config.ts`（配置）、`e2e/setup/`（全局设置）、`e2e/tests/`（测试文件）、`e2e/fixtures/`（测试数据）

#### Scenario: 测试文件命名规范
- **WHEN** 检查 `e2e/tests/` 目录
- **THEN** 所有测试文件以 `.spec.ts` 结尾，名称反映被测试功能域（如 `auth.spec.ts`、`sessions.spec.ts`）

### Requirement: globalSetup SHALL 提供测试前置条件
测试运行前 SHALL 自动完成认证和服务器状态检测。

#### Scenario: 服务器未运行时给出清晰错误
- **WHEN** 后端网关未在配置端口运行
- **THEN** globalSetup 抛出包含启动命令提示的错误信息

#### Scenario: 认证状态被保存和复用
- **WHEN** globalSetup 完成登录
- **THEN** 认证状态保存到 Playwright `storageState` 文件，所有测试复用该状态

### Requirement: 测试环境 SHALL 与单元测试隔离
E2E 测试和 Vitest 单元测试 SHALL 可独立运行、互不干扰。

#### Scenario: 并行运行测试
- **WHEN** 同时执行 `npm run test` 和 `npm run test:e2e`
- **THEN** 两个测试套件独立运行，无端口冲突或文件冲突
