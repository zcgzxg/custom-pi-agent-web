/**
 * RealSdkAdapter — 基于 Pi Agent SDK 的真实适配器
 *
 * 通过 @earendil-works/pi-coding-agent SDK 直接与 Pi Agent 交互。
 *
 * 架构设计：
 * - 已有 Pi Agent JSONL 会话：只读展示（从文件系统扫描元数据）
 * - 通过此适配器创建的会话：可交互（SDK AgentSession，可 prompt/subscribe）
 * - 模型列表：从 Pi Agent ModelRegistry 获取
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { homedir } from 'os';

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

// SDK 类型（延迟加载）
type PiCodingAgent = typeof import('@earendil-works/pi-coding-agent');

let sdkModule: PiCodingAgent | null = null;

/** 动态加载 SDK，避免构建时依赖问题 */
async function loadSdk(): Promise<void> {
  if (!sdkModule) {
    try {
      sdkModule = await import('@earendil-works/pi-coding-agent');
    } catch (error) {
      throw appError(
        ERROR_CODES.SDK_NOT_LOADED,
        `无法加载 @earendil-works/pi-coding-agent SDK: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

// ---------------------------------------------------------------------------
// 配置
// ---------------------------------------------------------------------------

const DEFAULT_MODEL = process.env.PI_DEFAULT_MODEL || 'gpt-5.5';
const AGENT_DIR = resolve(homedir(), '.pi', 'agent');
const SESSIONS_DIR = join(AGENT_DIR, 'sessions');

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
  SDK_NOT_LOADED: 'SDK_NOT_LOADED',
} as const;

type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

function appError(code: ErrorCode, message: string, original?: unknown): AppError {
  return { code, message, original };
}

// ---------------------------------------------------------------------------
// 工具函数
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
// 模型缓存
// ---------------------------------------------------------------------------

let modelRegistry: any = null;

async function getModelRegistry() {
  await loadSdk();
  if (!modelRegistry) {
    const { AuthStorage, ModelRegistry } = sdkModule!;
    const authStorage = AuthStorage.create();
    const modelsPath = join(AGENT_DIR, 'models.json');
    modelRegistry = ModelRegistry.create(authStorage, modelsPath);
  }
  return modelRegistry;
}

function convertModel(m: any): Model {
  return {
    id: m.id,
    name: m.name,
    provider: m.provider,
    isDefault: m.id === DEFAULT_MODEL,
  };
}

// ---------------------------------------------------------------------------
// 扫描已有 Pi Agent JSONL 会话（只读元数据）
// ---------------------------------------------------------------------------

interface PiSessionMeta {
  sessionId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  modelId?: string;
  messageCount: number;
}

function parseSessionFile(filePath: string): PiSessionMeta | null {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.trim().split('\n');

    let id = '';
    let createdAt = 0;
    let modelId: string | undefined;
    let lastMessageTime = 0;
    let messageCount = 0;

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const entry = JSON.parse(line);
        if (entry.type === 'session') {
          id = entry.id || '';
          createdAt = new Date(entry.timestamp).getTime();
        } else if (entry.type === 'model_change') {
          modelId = entry.modelId;
        } else if (entry.type === 'message' && entry.message) {
          const ts = new Date(entry.timestamp).getTime();
          if (ts > lastMessageTime) lastMessageTime = ts;
          if (entry.message.role === 'user' || entry.message.role === 'assistant') {
            messageCount++;
          }
        }
      } catch {
        // Skip malformed lines
      }
    }

    if (!id) return null;

    // 从文件名提取日期作为标题
    const baseName = filePath.split('/').pop() || '';
    const datePart = baseName.match(/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}/)?.[0] || '';
    const title = datePart
      ? datePart.replace(/T/, ' ').replace(/-/g, '/').replace(/(\d{2})\/(\d{2})\/(\d{2})$/, '$1:$2:$3')
      : id.substring(0, 8);

    return { sessionId: id, title, createdAt, updatedAt: lastMessageTime || createdAt, modelId, messageCount };
  } catch {
    return null;
  }
}

function scanExistingSessions(): PiSessionMeta[] {
  const results: PiSessionMeta[] = [];
  if (!existsSync(SESSIONS_DIR)) return results;

  for (const subDir of readdirSync(SESSIONS_DIR)) {
    const dirPath = join(SESSIONS_DIR, subDir);
    if (!statSync(dirPath).isDirectory()) continue;
    try {
      for (const file of readdirSync(dirPath)) {
        if (!file.endsWith('.jsonl')) continue;
        const meta = parseSessionFile(join(dirPath, file));
        if (meta) results.push(meta);
      }
    } catch {
      // Skip unreadable directories
    }
  }

  results.sort((a, b) => b.updatedAt - a.updatedAt);
  return results;
}

function parseMessagesFromFile(sessionId: string): Message[] {
  const messages: Message[] = [];
  if (!existsSync(SESSIONS_DIR)) return messages;

  for (const subDir of readdirSync(SESSIONS_DIR)) {
    const dirPath = join(SESSIONS_DIR, subDir);
    if (!statSync(dirPath).isDirectory()) continue;
    try {
      for (const file of readdirSync(dirPath)) {
        if (!file.endsWith('.jsonl')) continue;
        const filePath = join(dirPath, file);
        const content = readFileSync(filePath, 'utf-8');
        const lines = content.trim().split('\n');
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const entry = JSON.parse(line);
            if (entry.type === 'message' && entry.message?.sessionId === sessionId) {
              messages.push({
                id: entry.message.id || uid('msg'),
                sessionId,
                role: entry.message.role || 'user',
                content: entry.message.content || '',
                status: 'complete',
                attachments: [],
                createdAt: new Date(entry.timestamp).getTime(),
              });
            }
          } catch {
            // Skip malformed lines
          }
        }
      }
    } catch {
      // Skip unreadable directories
    }
  }

  return messages;
}

// ---------------------------------------------------------------------------
// 可交互会话存储（仅通过 createSession 创建的）
// ---------------------------------------------------------------------------

interface SessionRecord {
  session: Session;
  sdkSession: any; // AgentSession
  messages: Message[];
  activeRun: AbortController | null;
}

const interactiveSessions: Map<string, SessionRecord> = new Map();

// ---------------------------------------------------------------------------
// RealSdkAdapter
// ---------------------------------------------------------------------------

export class RealSdkAdapter implements PiAdapter {

  // -- prompt (streaming) --

  async *prompt(
    sessionId: string,
    message: string,
    _attachments?: Attachment[],
    onEvent?: (event: RuntimeEvent) => void,
  ): AsyncIterable<RuntimeEvent> {
    await loadSdk();

    const record = interactiveSessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在或为只读历史会话`);
    }

    if (record.activeRun) {
      throw appError(ERROR_CODES.RUN_ALREADY_ACTIVE, '该会话已有运行中的任务');
    }

    if (!message.trim()) {
      throw appError(ERROR_CODES.INVALID_INPUT, '消息内容不能为空');
    }

    const controller = new AbortController();
    record.activeRun = controller;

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
    record.session.updatedAt = now();

    // 使用事件队列模式：subscribe 回调收集事件，generator 消费
    const eventQueue: RuntimeEvent[] = [];
    let queueNotifier: (() => void) | null = null;
    let agentEnded = false;
    let assistantContent = '';

    const queueChanged = new Promise<void>((resolve) => { queueNotifier = resolve; });

    const unsubscribe = record.sdkSession.subscribe((event: any) => {
      if (controller.signal.aborted) return;

      if (event.type === 'message_update') {
        const ae = event.assistantMessageEvent;
        if (ae?.type === 'text_delta' && ae.delta) {
          assistantContent += ae.delta;
          const evt: RuntimeEvent = { type: 'text_delta', data: { delta: ae.delta } };
          eventQueue.push(evt);
          if (onEvent) onEvent(evt);
          if (queueNotifier) { const n = queueNotifier; queueNotifier = null; n(); }
        }
      } else if (event.type === 'agent_end') {
        agentEnded = true;
        if (queueNotifier) { const n = queueNotifier; queueNotifier = null; n(); }
      }
    });

    try {
      // 发送消息（触发 Agent 运行）
      await record.sdkSession.prompt(message);

      // 消费事件队列直到 agent_end
      while (!agentEnded && !controller.signal.aborted) {
        if (eventQueue.length > 0) {
          yield eventQueue.shift()!;
          continue;
        }
        // 队列为空，等待新事件
        await Promise.race([
          queueChanged,
          new Promise<void>((resolve) => setTimeout(resolve, 100)),
        ]);
      }

      // 消费剩余队列
      while (eventQueue.length > 0) {
        yield eventQueue.shift()!;
      }

      // 如果中止了，发送 stop 事件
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
        content: assistantContent,
        status: 'complete',
        attachments: [],
        createdAt: now(),
      };
      record.messages.push(assistantMsg);

      // 发送 complete 事件
      const completeEvt: RuntimeEvent = {
        type: 'complete',
        data: {
          messageId: assistantMsg.id,
          tokenUsage: { input: 0, output: 0, total: 0 },
        },
      };
      if (onEvent) onEvent(completeEvt);
      yield completeEvt;

    } finally {
      unsubscribe();
      record.activeRun = null;
    }
  }

  // -- abort --

  abort(sessionId: string): void {
    const record = interactiveSessions.get(sessionId);
    if (record?.activeRun) {
      record.activeRun.abort();
      record.activeRun = null;
      try { record.sdkSession.abort(); } catch { /* ignore */ }
    }
  }

  // -- models --

  async getModels(): Promise<Model[]> {
    await loadSdk();
    try {
      const registry = await getModelRegistry();
      const available = registry.getAvailable();
      if (available.length === 0) {
        return [{ id: DEFAULT_MODEL, name: DEFAULT_MODEL, provider: 'default', isDefault: true }];
      }
      return available.map(convertModel);
    } catch (error) {
      console.error('Failed to get models from SDK:', error);
      return [{ id: DEFAULT_MODEL, name: DEFAULT_MODEL, provider: 'default', isDefault: true }];
    }
  }

  async setModel(sessionId: string, modelId: string): Promise<void> {
    await loadSdk();
    const record = interactiveSessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
    }
    try {
      const registry = await getModelRegistry();
      const allModels = registry.getAll();
      const model = allModels.find((m: any) => m.id === modelId);
      if (!model) {
        throw appError(ERROR_CODES.MODEL_NOT_FOUND, `模型 ${modelId} 不存在`);
      }
      await record.sdkSession.setModel(model);
      record.session.model = modelId;
      record.session.updatedAt = now();
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error) throw error;
      throw appError(ERROR_CODES.MODEL_NOT_FOUND, `无法切换模型 ${modelId}: ${error instanceof Error ? error.message : String(error)}`, error);
    }
  }

  // -- commands --

  async getCommands(): Promise<Command[]> {
    await loadSdk();
    return [];
  }

  // -- sessions --

  async listSessions(): Promise<Session[]> {
    await loadSdk();

    const result: Session[] = [];

    // 1. 已有 Pi Agent 会话（只读）
    const existing = scanExistingSessions();
    const existingIds = new Set<string>();
    for (const meta of existing) {
      existingIds.add(meta.sessionId);
      result.push({
        id: meta.sessionId,
        title: meta.title,
        createdAt: meta.createdAt,
        updatedAt: meta.updatedAt,
        tokenStats: { tokens: 0, cost: 0, currency: 'USD' },
        model: meta.modelId || DEFAULT_MODEL,
      });
    }

    // 2. 交互式会话（排除已在只读列表中的）
    for (const record of interactiveSessions.values()) {
      if (!existingIds.has(record.session.id)) {
        result.push({ ...record.session });
      }
    }

    result.sort((a, b) => b.updatedAt - a.updatedAt);
    return result;
  }

  async createSession(): Promise<Session> {
    await loadSdk();

    try {
      const registry = await getModelRegistry();
      const available = registry.getAvailable();
      const model = available.find((m: any) => m.id === DEFAULT_MODEL) || available[0] || null;

      const { session: sdkSession } = await sdkModule!.createAgentSession({
        model: model || undefined,
      });

      const sessionId = sdkSession.sessionId || uid('sess');
      const session: Session = {
        id: sessionId,
        title: '新对话',
        createdAt: now(),
        updatedAt: now(),
        tokenStats: { tokens: 0, cost: 0, currency: 'USD' },
        model: model?.id || DEFAULT_MODEL,
      };

      interactiveSessions.set(sessionId, {
        session,
        sdkSession,
        messages: [],
        activeRun: null,
      });

      return { ...session };
    } catch (error) {
      throw appError(
        ERROR_CODES.INTERNAL_ERROR,
        `创建会话失败: ${error instanceof Error ? error.message : String(error)}`,
        error,
      );
    }
  }

  async switchSession(sessionId: string): Promise<Session> {
    await loadSdk();

    // 先在交互式会话中查找
    const record = interactiveSessions.get(sessionId);
    if (record) {
      record.session.updatedAt = now();
      return { ...record.session };
    }

    // 然后在只读会话中查找
    const existing = scanExistingSessions();
    const meta = existing.find(e => e.sessionId === sessionId);
    if (meta) {
      return {
        id: meta.sessionId,
        title: meta.title,
        createdAt: meta.createdAt,
        updatedAt: meta.updatedAt,
        tokenStats: { tokens: 0, cost: 0, currency: 'USD' },
        model: meta.modelId || DEFAULT_MODEL,
      };
    }

    throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
  }

  async deleteSession(sessionId: string): Promise<void> {
    await loadSdk();

    const record = interactiveSessions.get(sessionId);
    if (!record) {
      throw appError(ERROR_CODES.SESSION_NOT_FOUND, `无法删除只读历史会话 ${sessionId}`);
    }

    if (record.activeRun) {
      record.activeRun.abort();
      record.activeRun = null;
    }
    try { record.sdkSession.dispose?.(); } catch { /* ignore */ }
    interactiveSessions.delete(sessionId);
  }

  async getMessages(sessionId: string): Promise<Message[]> {
    const record = interactiveSessions.get(sessionId);
    if (record) {
      return [...record.messages];
    }

    // 只读历史会话：重新解析 JSONL 文件
    const existing = scanExistingSessions();
    const meta = existing.find(e => e.sessionId === sessionId);
    if (meta) {
      // 解析 JSONL 获取消息
      return parseMessagesFromFile(sessionId);
    }

    throw appError(ERROR_CODES.SESSION_NOT_FOUND, `会话 ${sessionId} 不存在`);
  }

  // -- stats --

  async getSessionStats(sessionId: string): Promise<TokenStats> {
    await loadSdk();
    const record = interactiveSessions.get(sessionId);
    if (!record) return { tokens: 0, cost: 0, currency: 'USD' };
    try {
      const stats = record.sdkSession.getSessionStats?.();
      return { tokens: stats?.tokens?.total || 0, cost: stats?.cost || 0, currency: 'USD' };
    } catch {
      return { ...record.session.tokenStats };
    }
  }

  // -- error normalization --

  normalizeError(error: unknown): AppError {
    if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
      return error as AppError;
    }
    if (error instanceof Error) {
      if (error.name === 'AbortError') return appError(ERROR_CODES.ABORTED, '操作已被用户中止');
      return appError(ERROR_CODES.INTERNAL_ERROR, error.message, error);
    }
    if (typeof error === 'string') return appError(ERROR_CODES.INTERNAL_ERROR, error);
    return appError(ERROR_CODES.INTERNAL_ERROR, '未知错误', error);
  }
}
