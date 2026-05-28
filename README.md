# Custom Pi Agent Web

一个基于 React + TypeScript 的定制 Pi Agent 网页客户端，提供深色主题优先的聊天界面、流式输出、会话管理、附件支持和斜杠命令选择器。

## 项目简介

本项目为 [Pi Agent](https://github.com/earendil-works/pi-coding-agent) 构建了一个定制化的 Web UI，通过 Node.js 网关将浏览器请求桥接到 Pi Agent 的 SDK 或 RPC 接口。浏览器端不直接访问 Pi Agent 进程，所有敏感操作（认证、文件处理、会话管理）均由后端网关代理。

## 技术栈

| 层 | 技术 |
|---|---|
| **前端** | React 18, TypeScript, Vite |
| **UI** | Tailwind CSS, Radix UI primitives, Lucide icons |
| **状态管理** | Zustand (客户端状态), TanStack Query (服务端状态) |
| **后端** | Fastify (Node.js), Zod (配置验证) |
| **消息渲染** | react-markdown + remark-gfm, rehype-highlight, DOMPurify |
| **测试** | Vitest + jsdom |
| **Pi 集成** | MockPiAdapter (开发) / RealSdkAdapter (待实现) |

## 架构概览

```
┌─────────────────────────────────────────────────┐
│                  Browser (React)                 │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Sessions │  │  Chat    │  │  Composer     │  │
│  │ Sidebar  │  │ Message  │  │  + Picker     │  │
│  └────┬─────┘  │ Stream   │  └───────┬───────┘  │
│       │        └────┬─────┘          │          │
│       └─────────────┼────────────────┘          │
│                     │ HTTP/SSE API              │
└─────────────────────┼───────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────┐
│              Backend Gateway (Fastify)            │
│  ┌──────────┐  ┌──────────────┐  ┌────────────┐ │
│  │ Auth     │  │ Route        │  │ Pi Adapter │ │
│  │ (Basic)  │  │ Controllers  │  │ Interface  │ │
│  └──────────┘  └──────────────┘  └─────┬──────┘ │
└─────────────────────────────────────────┼───────┘
                                          │
                        ┌─────────────────┼─────────────┐
                        │ MockPiAdapter   │ RealSdkAdapter │
                        │ (开发/测试)     │ (生产, 待实现) │
                        └─────────────────┼─────────────┘
                                          │
                                  ┌───────▼───────┐
                                  │  Pi Agent      │
                                  │  (SDK / RPC)   │
                                  └───────────────┘
```

## 环境变量

### 必需变量

| 变量 | 说明 | 示例 |
|---|---|---|
| `BASIC_AUTH_USER` | 网关 Basic Auth 用户名（不能为空） | `admin` |
| `BASIC_AUTH_PASSWORD` | 网关 Basic Auth 密码（不能为空） | `secret123` |

### 可选变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `PORT` | `3000` | 后端网关服务端口 |
| `FRONTEND_DEV_URL` | `http://localhost:5173` | Vite 开发服务器 URL（开发模式 CORS 白名单） |
| `NODE_ENV` | `development` | 运行环境：`development`、`production`、`test` |

> 启动时如果缺少必需变量，服务器会立即退出并显示清晰的错误信息。

## E2E 测试

项目使用 Playwright 进行端到端集成测试。

```bash
# 运行全部 E2E 测试（headless 模式）
npm run test:e2e

# 打开 Playwright UI 界面（调试测试用）
npm run test:e2e:ui

# 在有头浏览器模式下运行（可视化查看测试执行）
npm run test:e2e:headed
```

> **前置要求**: 运行 E2E 测试前，后端网关（`npm run server`）和前端开发服务器（`npm run dev`）都需要启动。

## 开发命令

```bash
# 安装依赖
npm install

# 启动前端开发服务器（Vite, HMR）
npm run dev

# 启动后端网关服务器（带热重载）
npm run server

# 生产构建（类型检查 + Vite 构建）
npm run build

# 仅类型检查
npm run typecheck

# Lint 检查
npm run lint

# 运行测试
npm run test

# 生产环境运行网关
npm run server:prod
```

## 快速开始

```bash
# 1. 复制环境变量配置
cp .env.example .env

# 2. 编辑 .env，填入你的认证凭据
#    BASIC_AUTH_USER=你的用户名
#    BASIC_AUTH_PASSWORD=你的密码

# 3. 安装依赖
npm install

# 4. 启动开发服务器（前端 + 后端，两个终端窗口）
npm run dev    # 前端 → http://localhost:5173
npm run server # 后端 → http://localhost:3000
```

## Pi 集成模式

后端网关通过 **Pi Adapter 接口** 统一封装与 Pi Agent 的交互，屏蔽 SDK 和 RPC 模式的差异。

| 模式 | 适配器 | 说明 |
|---|---|---|
| **Mock 模式** | `MockPiAdapter` | 默认模式，提供模拟数据和流式行为，用于前端 UI 开发和测试 |
| **SDK 模式** | `RealSdkAdapter`（待实现） | 通过 `@earendil-works/pi-coding-agent` SDK 直接调用 Pi Agent |
| **RPC 模式** | `RealRpcAdapter`（待实现） | 通过 `pi --mode rpc` JSON-RPC 协议与 Pi Agent 进程通信 |

### 切换适配器

在 `server/index.ts` 中切换：

```typescript
// 当前：Mock 模式（开发）
const piAdapter: PiAdapter = new MockPiAdapter();

// 未来：切换到真实 SDK
// const piAdapter: PiAdapter = new RealSdkAdapter({ /* config */ });
```

网关向浏览器暴露的 API 不会泄露具体使用了哪种适配器。

### 当前已实现的适配器功能

- ✅ 流式 prompt 输出（text_delta 事件）
- ✅ Abort 中止
- ✅ 模型列表获取与切换
- ✅ 命令发现
- ✅ 会话列表、创建、切换、删除
- ✅ Token 统计
- ✅ 错误规范化映射

## 已知限制

1. **Mock 适配器**：当前使用模拟数据，流式输出是预置文本的随机选择，不代表真实 Pi Agent 行为。
2. **Basic Auth 为第一层保护**：适合个人/本地部署，不适合多用户或生产环境。未来可扩展为 OAuth/SAML。
3. **附件类型**：优先支持图片（PNG/JPG/GIF/WebP），其他文件类型（PDF/TXT/MD/CSV/JSON）仅做元数据展示，实际处理取决于 Pi Agent 工具支持。
4. **会话存储**：当前使用内存存储（in-memory），服务重启后会丢失。未来可扩展为 Redis 或数据库。
5. **文件上传大小**：限制为 10MB。
6. **流式 Markdown 重渲染**：长文本流式输出可能引起 Markdown 重渲染开销，当前通过隔离 `RichMessage` 组件来限制影响范围。
7. **虚拟滚动**：当前使用原生 scroll + sticky-scroll 行为，长对话场景下可后续接入 `@tanstack/react-virtual`。
8. **Pi Agent SDK/RPC 适配器未实现**：`RealSdkAdapter` 和 `RealRpcAdapter` 待实现，需要实际 Pi Agent 安装才能完成集成验证。

## 目录结构

```
├── src/                        # 前端 React 应用
│   ├── components/             # UI 组件
│   │   ├── auth/               # 登录组件
│   │   ├── chat/               # 聊天界面
│   │   ├── composer/           # 输入框 + 命令选择器
│   │   ├── messages/           # 消息渲染
│   │   ├── sessions/           # 会话侧边栏
│   │   └── ui/                 # UI 基础组件
│   ├── hooks/                  # React Hooks
│   ├── lib/                    # 工具函数
│   │   ├── api/                # 前端 API 调用
│   │   └── __tests__/          # 前端单元测试
│   ├── shared/                 # 共享类型
│   └── stores/                 # Zustand 状态管理
├── server/                     # 后端 Fastify 网关
│   ├── adapters/pi/            # Pi Agent 适配器
│   ├── plugins/                # Fastify 插件
│   ├── routes/                 # API 路由
│   ├── shared/types/           # 前后端共享类型
│   └── __tests__/              # 后端单元测试
├── dist/                       # 生产构建输出
├── openspec/                   # OpenSpec 变更规范
│   └── changes/custom-pi-agent-web/
│       ├── proposal.md         # 产品提案
│       ├── design.md           # 设计文档
│       └── tasks.md            # 任务清单
└── package.json
```

## 许可证

MIT
