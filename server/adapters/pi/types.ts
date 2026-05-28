/**
 * Pi Adapter 接口定义
 *
 * 抽象层：隐藏 SDK 与 RPC 模式的差异，为浏览器端路由提供统一的操作接口。
 * 具体实现（MockPiAdapter、RealSdkAdapter 等）实现此接口，server/index.ts 负责注入。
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

/**
 * Pi Agent 适配器接口。
 *
 * 所有与 Pi Agent 运行时交互的操作均通过此接口进行，
 * 屏蔽底层 SDK 调用或 RPC 通信的细节。
 */
export interface PiAdapter {
  /**
   * 向指定会话发送提示词并流式返回运行时事件。
   *
   * @param sessionId - 目标会话 ID
   * @param message - 用户消息文本
   * @param attachments - 可选的附件列表
   * @param onEvent - 可选的事件回调，用于服务端内部处理
   * @returns 异步可迭代对象，产出 RuntimeEvent
   */
  prompt(
    sessionId: string,
    message: string,
    attachments?: Attachment[],
    onEvent?: (event: RuntimeEvent) => void,
  ): AsyncIterable<RuntimeEvent>;

  /**
   * 中止指定会话的当前运行。
   *
   * @param sessionId - 目标会话 ID
   */
  abort(sessionId: string): void;

  /**
   * 获取可用的模型列表。
   *
   * @returns 模型数组
   */
  getModels(): Promise<Model[]>;

  /**
   * 切换指定会话使用的模型。
   *
   * @param sessionId - 目标会话 ID
   * @param modelId - 目标模型 ID
   */
  setModel(sessionId: string, modelId: string): Promise<void>;

  /**
   * 获取 Pi Agent 支持的命令列表。
   *
   * @returns 命令数组
   */
  getCommands(): Promise<Command[]>;

  /**
   * 获取所有会话列表。
   *
   * @returns 会话数组
   */
  listSessions(): Promise<Session[]>;

  /**
   * 创建新会话。
   *
   * @returns 新创建的会话
   */
  createSession(): Promise<Session>;

  /**
   * 切换到指定会话。
   *
   * @param sessionId - 目标会话 ID
   * @returns 切换后的会话
   */
  switchSession(sessionId: string): Promise<Session>;

  /**
   * 删除指定会话。
   *
   * @param sessionId - 目标会话 ID
   */
  deleteSession(sessionId: string): Promise<void>;

  /**
   * 获取指定会话的 Token 使用统计。
   *
   * @param sessionId - 目标会话 ID
   * @returns Token 统计信息
   */
  getSessionStats(sessionId: string): Promise<TokenStats>;

  /**
   * 将底层错误映射为前端可理解的稳定 AppError。
   *
   * @param error - 未知错误对象
   * @returns 标准化的 AppError
   */
  normalizeError(error: unknown): AppError;
}
