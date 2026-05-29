/**
 * Mock Pi Adapter — 模拟实现
 *
 * 在真实 Pi Agent SDK 接入前，提供逼真的模拟数据与流式行为，
 * 供前端 UI 全流程测试使用。
 *
 * 特性：
 * - 模拟 prompt 流式输出（setTimeout + text delta 分段）
 * - 内存存储 sessions / models / commands / stats
 * - 合理的 mock 数据（贴近真实 API 响应）
 * - 错误映射：将模拟异常映射为稳定 AppError
 */
import type {
  Session,
  Message,
  RuntimeEvent,
  Model,
  Command,
  Attachment,
  TokenStats,
  AppError,
} from '../../shared/types/index.js';
import type { PiAdapter } from './types.js';

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 从配置文件加载 mock 数据
const loadMockData = () => {
  const configPath = join(__dirname, '../../config/mock-data.json');
  const data = readFileSync(configPath, 'utf-8');
  return JSON.parse(data);
};

const { models: MOCK_MODELS, commands: MOCK_COMMANDS } = loadMockData();

// ---------------------------------------------------------------------------
// 内部工具
// ---------------------------------------------------------------------------

let idCounter = 0;
function uid(prefix = 'id'): string {
  idCounter += 1;
  return `${prefix}_${idCounter}_${Date.now().toString(36)}`;
}

function now(): number {
  return Date.now();
}

// ---------------------------------------------------------------------------
// Mock 种子数据（从配置文件加载，见文件顶部）
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 内存存储
// ---------------------------------------------------------------------------

interface SessionRecord {
  session: Session;
  messages: Message[];
  activeRun: AbortController | null;
}

const sessions: Map<string, SessionRecord> = new Map();
const defaultModelId = MOCK_MODELS.find((m) => m.isDefault)?.id ?? MOCK_MODELS[0]?.id ?? 'gpt-4o';

// 初始化：不再预置硬编码会话，会话完全通过 API 动态创建
function seedSessions(): void {
  // 空实现 - 会话数据完全通过 createSession() API 动态创建
}

seedSessions();

// ---------------------------------------------------------------------------
// 模拟响应文本
// ---------------------------------------------------------------------------

const MOCK_RESPONSES: string[] = [
  '好的，让我来帮你分析这个问题。\n\n首先，我们需要理解核心概念。在编程中，**抽象**是管理复杂性的关键工具。通过隐藏不必要的细节，我们可以专注于真正重要的部分。\n\n让我举一个具体的例子：\n\n```typescript\ninterface Repository<T> {\n  findById(id: string): Promise<T | null>;\n  save(entity: T): Promise<void>;\n  delete(id: string): Promise<boolean>;\n}\n```\n\n这个接口定义了一个通用的数据访问层，可以适用于任何实体类型。\n\n你觉得这个方向如何？我可以进一步展开。',
  '这是一个很好的问题！我来逐步解释。\n\n## 第一步：理解问题\n\n在开始编写代码之前，我们需要明确需求：\n\n1. 输入是什么？\n2. 输出期望是什么？\n3. 有哪些边界情况需要考虑？\n\n## 第二步：设计方案\n\n基于以上分析，我建议采用以下架构：\n\n```\nClient → Gateway → Service → Repository → Database\n```\n\n这种分层架构有以下优势：\n- **关注点分离**：每层只关心自己的职责\n- **可测试性**：可以独立测试每一层\n- **可维护性**：修改一层不影响其他层\n\n## 第三步：实现\n\n需要我开始编写代码吗？',
  '让我帮你解决这个问题。\n\n根据错误信息，问题很可能出在**依赖注入**的配置上。以下是排查步骤：\n\n### 检查项\n\n- [ ] 确认 provider 已正确注册到模块中\n- [ ] 检查导入路径是否正确\n- [ ] 验证 token 名称是否匹配\n\n### 常见原因\n\n最常见的原因是忘记在 `providers` 数组中添加服务：\n\n```typescript\n@Module({\n  providers: [MyService],  // ← 确保这里包含了\n  exports: [MyService],\n})\nexport class MyModule {}\n```\n\n修复后重新运行应该就可以了。如果还有问题，请告诉我具体的错误信息。',
];

/** 将文本按合理粒度分段，模拟流式输出 */
function splitIntoDeltas(text: string): string[] {
  const deltas: string[] = [];
  // 按字符块分段（模拟 token 级别流式）
  let i = 0;
  while (i < text.length) {
    // 每段 3-12 个字符，模拟真实 streaming 的 chunk 大小
    const chunkSize = 3 + Math.floor(Math.random() * 10);
    deltas.push(text.slice(i, i + chunkSize));
    i += chunkSize;
  }
  return deltas;
}

/** 从预置响应中选择一个 */
function pickResponse(): string {
  return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
}

// ---------------------------------------------------------------------------
// 错误码定义
// ---------------------------------------------------------------------------

export const ERROR_CODES = {
  SESSION_NOT_FOUND: 'SESSION_NOT_FOUND',
  MODEL_NOT_FOUND: 'MODEL_NOT_FOUND',
  RUN_ALREADY_ACTIVE: 'RUN_ALREADY_ACTIVE',
  INVALID_INPUT: 'INVALID_INPUT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  ABORTED: 'ABORTED',
} as const;

type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

function appError(code: ErrorCode, message: string, original?: unknown): AppError {
  return { code, message, original };
}

// ---------------------------------------------------------------------------
// MockPiAdapter
// ---------------------------------------------------------------------------

export class MockPiAdapter implements PiAdapter {
  // -- prompt (streaming) --

  async *prompt(
    sessionId: string,
    message: string,
    _attachments?: Attachment[],
    onEvent?: (event: RuntimeEvent) => void,
  ): AsyncIterable<RuntimeEvent> {
    const record = sessions.get(sessionId);
    if (!record) {
      const err = appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
      throw err;
    }

    if (record.activeRun) {
      const err = appError(ERROR_CODES.RUN_ALREADY_ACTIVE, '该会话已有运行中的任务');
      throw err;
    }

    if (!message.trim()) {
      const err = appError(ERROR_CODES.INVALID_INPUT, '消息内容不能为空');
      throw err;
    }

    // 记录用户消息
    const userMsg: Message = {
      id: uid('msg'),
      sessionId,
      role: 'user',
      content: message,
      status: 'complete',
      attachments: _attachments ?? [],
      createdAt: now(),
    };
    record.messages.push(userMsg);

    // 创建 abort controller
    const controller = new AbortController();
    record.activeRun = controller;

    // 更新会话
    record.session.updatedAt = now();

    // 模拟延迟后开始流式输出
    const responseText = pickResponse();
    const deltas = splitIntoDeltas(responseText);

    // 模拟 "thinking" 延迟
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 300 + Math.random() * 500);
      controller.signal.addEventListener('abort', () => {
        clearTimeout(timer);
        resolve();
      });
    });

    if (controller.signal.aborted) {
      record.activeRun = null;
      const evt: RuntimeEvent = { type: 'stop', data: { reason: 'user_abort' } };
      if (onEvent) onEvent(evt);
      yield evt;
      return;
    }

    // 流式输出 text_delta
    for (const delta of deltas) {
      if (controller.signal.aborted) {
        break;
      }

      // 模拟网络延迟（20-80ms）
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 20 + Math.random() * 60);
      });

      if (controller.signal.aborted) {
        break;
      }

      const evt: RuntimeEvent = { type: 'text_delta', data: { delta } };
      if (onEvent) onEvent(evt);
      yield evt;
    }

    record.activeRun = null;

    if (controller.signal.aborted) {
      const evt: RuntimeEvent = { type: 'stop', data: { reason: 'user_abort' } };
      if (onEvent) onEvent(evt);
      yield evt;
      return;
    }

    // 记录助手消息
    const assistantMsg: Message = {
      id: uid('msg'),
      sessionId,
      role: 'assistant',
      content: responseText,
      status: 'complete',
      attachments: [],
      createdAt: now(),
    };
    record.messages.push(assistantMsg);

    // 更新 token 统计
    const inputTokens = message.length * 0.7;
    const outputTokens = responseText.length * 0.7;
    record.session.tokenStats.tokens += Math.round(inputTokens + outputTokens);
    record.session.tokenStats.cost += Math.round((inputTokens + outputTokens) * 0.00001 * 1000) / 1000;

    // complete 事件
    const completeEvt: RuntimeEvent = {
      type: 'complete',
      data: {
        messageId: assistantMsg.id,
        tokenUsage: {
          input: Math.round(inputTokens),
          output: Math.round(outputTokens),
          total: Math.round(inputTokens + outputTokens),
        },
      },
    };
    if (onEvent) onEvent(completeEvt);
    yield completeEvt;
  }

  // -- abort --

  abort(sessionId: string): void {
    const record = sessions.get(sessionId);
    if (record?.activeRun) {
      record.activeRun.abort();
      record.activeRun = null;
    }
  }

  // -- models --

  async getModels(): Promise<Model[]> {
    return [...MOCK_MODELS];
  }

  async setModel(sessionId: string, modelId: string): Promise<void> {
    const record = sessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
    }

    const model = MOCK_MODELS.find((m) => m.id === modelId);
    if (!model) {
      throw appError(ERROR_CODES.MODEL_NOT_FOUND, `模型 ${modelId} 不存在`);
    }

    record.session.model = modelId;
    record.session.updatedAt = now();
  }

  // -- commands --

  async getCommands(): Promise<Command[]> {
    return [...MOCK_COMMANDS];
  }

  // -- sessions --

  async listSessions(): Promise<Session[]> {
    const result: Session[] = [];
    for (const record of sessions.values()) {
      result.push({ ...record.session });
    }
    // 按 updatedAt 倒序
    result.sort((a, b) => b.updatedAt - a.updatedAt);
    return result;
  }

  async createSession(): Promise<Session> {
    const session: Session = {
      id: uid('sess'),
      title: '新对话',
      createdAt: now(),
      updatedAt: now(),
      tokenStats: { tokens: 0, cost: 0, currency: 'USD' },
      model: defaultModelId,
    };
    sessions.set(session.id, {
      session,
      messages: [],
      activeRun: null,
    });
    return { ...session };
  }

  async switchSession(sessionId: string): Promise<Session> {
    const record = sessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
    }
    record.session.updatedAt = now();
    return { ...record.session };
  }

  async deleteSession(sessionId: string): Promise<void> {
    const record = sessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
    }

    // 如果有运行中的任务，先中止
    if (record.activeRun) {
      record.activeRun.abort();
      record.activeRun = null;
    }

    sessions.delete(sessionId);
  }

  async getMessages(sessionId: string): Promise<Message[]> {
    const record = sessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
    }
    return [...record.messages];
  }

  // -- stats --

  async getSessionStats(sessionId: string): Promise<TokenStats> {
    const record = sessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
    }
    return { ...record.session.tokenStats };
  }

  // -- error normalization --

  normalizeError(error: unknown): AppError {
    // 已经是 AppError，直接返回
    if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
      return error as AppError;
    }

    // Error 实例
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return appError(ERROR_CODES.ABORTED, '操作已被用户中止');
      }
      return appError(ERROR_CODES.INTERNAL_ERROR, error.message, error);
    }

    // 字符串
    if (typeof error === 'string') {
      return appError(ERROR_CODES.INTERNAL_ERROR, error);
    }

    // 未知
    return appError(ERROR_CODES.INTERNAL_ERROR, '未知错误', error);
  }
}
