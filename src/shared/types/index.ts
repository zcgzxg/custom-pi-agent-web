/**
 * Pi Agent 共享类型定义
 *
 * 为浏览器端路由与 Pi Agent SDK/RPC 之间的桥接提供标准化的 TypeScript 契约。
 * 所有类型设计为与具体实现无关，便于后续切换 SDK 或 RPC 模式。
 */

/**
 * 消息状态：描述消息在生命周期中的当前阶段。
 */
export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'stopped' | 'failed';

/**
 * Token 统计信息：记录一次会话或一轮对话的资源消耗。
 */
export interface TokenStats {
  /** 消耗的 token 总数 */
  tokens: number;
  /** 产生的费用 */
  cost: number;
  /** 货币单位（如 'USD', 'CNY'） */
  currency: string;
}

/**
 * 附件信息：用户上传或助手生成的文件附件。
 */
export interface Attachment {
  /** 唯一标识 */
  id: string;
  /** 文件名 */
  filename: string;
  /** MIME 类型 */
  mimeType: string;
  /** 文件大小（字节） */
  size: number;
  /** 预览 URL（图片等可预览资源） */
  previewUrl?: string;
  /** 附件当前状态 */
  status: 'draft' | 'uploading' | 'ready' | 'failed' | 'removed';
}

/**
 * 会话信息：一次完整的对话上下文。
 */
export interface Session {
  /** 会话唯一标识 */
  id: string;
  /** 会话标题 */
  title: string;
  /** 创建时间戳（毫秒） */
  createdAt: number;
  /** 最后更新时间戳（毫秒） */
  updatedAt: number;
  /** Token 使用统计 */
  tokenStats: TokenStats;
  /** 当前使用的模型 */
  model: string;
}

/**
 * 聊天消息：会话中的一条消息。
 */
export interface Message {
  /** 消息唯一标识 */
  id: string;
  /** 所属会话 ID */
  sessionId: string;
  /** 消息角色 */
  role: 'user' | 'assistant' | 'system';
  /** 消息文本内容（支持 Markdown） */
  content: string;
  /** 消息状态 */
  status: MessageStatus;
  /** 附带的附件列表 */
  attachments: Attachment[];
  /** 创建时间戳（毫秒） */
  createdAt: number;
}

/**
 * 模型信息：可用的 AI 模型。
 */
export interface Model {
  /** 模型唯一标识 */
  id: string;
  /** 模型显示名称 */
  name: string;
  /** 提供方（如 'OpenAI', 'Anthropic'） */
  provider: string;
  /** 是否为默认模型 */
  isDefault: boolean;
}

/**
 * 命令信息：Pi Agent 支持的斜杠命令。
 */
export interface Command {
  /** 命令唯一标识 */
  id: string;
  /** 命令名称（如 '/web'） */
  name: string;
  /** 命令描述 */
  description: string;
  /** 命令分类 */
  category: string;
}

/**
 * 运行时事件类型：流式输出过程中的事件。
 */
export type RuntimeEventType = 'text_delta' | 'tool_call' | 'complete' | 'error' | 'stop';

/**
 * 运行时事件：适配器向浏览器推送的流式事件。
 */
export interface RuntimeEvent {
  /** 事件类型 */
  type: RuntimeEventType;
  /** 事件附带数据，结构因类型而异 */
  data: Record<string, unknown>;
}

export type { AttachmentStatus, AttachmentDraft, ValidationResult } from './attachments.js';

/**
 * 应用级错误：适配器将底层错误映射为前端可理解的稳定错误状态。
 */
export interface AppError {
  /** 错误代码（稳定字符串，前端可据此做 UI 分支） */
  code: string;
  /** 人类可读的错误消息 */
  message: string;
  /** 原始错误（用于服务端日志，不暴露给前端） */
  original?: unknown;
}
