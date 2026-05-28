/**
 * 附件草稿相关类型定义
 *
 * 描述上传前、上传中、就绪、失败、已移除等完整生命周期状态。
 */

/** 附件草稿状态 */
export type AttachmentStatus = 'draft' | 'uploading' | 'ready' | 'failed' | 'removed';

/**
 * 附件草稿：用户上传前/中的文件快照。
 */
export interface AttachmentDraft {
  /** 唯一标识（客户端生成） */
  id: string;
  /** 原始 File 对象 */
  file: File;
  /** 文件名 */
  filename: string;
  /** MIME 类型 */
  mimeType: string;
  /** 文件大小（字节） */
  size: number;
  /** 预览 URL（base64 data URI 或 object URL，仅图片） */
  previewUrl: string | null;
  /** 当前状态 */
  status: AttachmentStatus;
  /** 上传进度 0-100 */
  progress: number;
  /** 错误信息 */
  error: string | null;
}

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
}
