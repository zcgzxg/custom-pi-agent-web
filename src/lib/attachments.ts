/**
 * 附件验证工具
 *
 * 验证文件类型和大小，返回结构化结果。
 */
import type { ValidationResult } from '@/shared/types/attachments';

/** 最大文件大小：10MB */
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** 允许的 MIME 类型 */
export const ALLOWED_MIME_TYPES = new Set([
  // 图片
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  // 文档
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
]);

/** 允许的文件扩展名（作为 MIME 缺失时的后备判断） */
export const ALLOWED_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp',
  '.pdf', '.txt', '.md', '.csv', '.json',
]);

/**
 * 验证单个文件是否符合附件要求。
 *
 * @param file - 待验证的 File 对象
 * @returns 验证结果 { valid, error? }
 */
export function validateAttachmentFile(file: File): ValidationResult {
  // 检查文件大小
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `文件大小 ${formatFileSize(file.size)} 超过限制（最大 ${formatFileSize(MAX_FILE_SIZE)}）`,
    };
  }

  // 检查 MIME 类型
  if (file.type && ALLOWED_MIME_TYPES.has(file.type)) {
    return { valid: true };
  }

  // 如果浏览器没有提供 MIME 类型，尝试通过扩展名判断
  const ext = getFileExtension(file.name).toLowerCase();
  if (ext && ALLOWED_EXTENSIONS.has(ext)) {
    return { valid: true };
  }

  // 不支持的类型
  const supportedTypes = Array.from(ALLOWED_MIME_TYPES)
    .map((t) => t.split('/')[1]?.toUpperCase() || t)
    .join('、');
  return {
    valid: false,
    error: `不支持的文件类型"${file.type || ext}"。支持：${supportedTypes}`,
  };
}

/**
 * 检查文件是否为图片。
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/') || /\.(png|jpg|jpeg|gif|webp)$/i.test(file.name);
}

/**
 * 生成文件预览 URL。
 *
 * 对于图片返回 base64 data URI，否则返回 null。
 */
export function generatePreviewUrl(file: File): Promise<string | null> {
  if (!isImageFile(file)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

/**
 * 格式化文件大小为人类可读字符串。
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * 获取文件扩展名（含点号）。
 */
function getFileExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx) : '';
}
