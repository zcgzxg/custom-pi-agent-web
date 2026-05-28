/**
 * 附件上传路由
 *
 * - POST /api/attachments/upload  上传文件并返回附件元数据
 *
 * 受 requireAuth 保护。使用 @fastify/multipart 解析 multipart/form-data。
 * 上传处理为简单的透传模式（不存储到云，仅返回文件元数据供 Pi adapter 使用）。
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import type { Multipart } from '@fastify/multipart';

/** 最大文件大小：10MB */
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** 允许的 MIME 类型 */
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
]);

interface UploadResponse {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  status: 'ready';
}

export async function registerUploadRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /api/attachments/upload — 文件上传
  fastify.post(
    '/api/attachments/upload',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        description: '上传附件文件',
        consumes: ['multipart/form-data'],
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              filename: { type: 'string' },
              mimeType: { type: 'string' },
              size: { type: 'number' },
              status: { type: 'string' },
            },
          },
          400: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
          413: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const part = await (request as any).file();

        if (!part) {
          return reply.code(400).send({
            error: 'Bad Request',
            message: '未找到上传文件',
          });
        }

        const { filename, mimetype, filesize } = part;

        // 检查文件大小
        if (filesize > MAX_FILE_SIZE) {
          return reply.code(413).send({
            error: 'Payload Too Large',
            message: `文件大小超过限制（最大 ${MAX_FILE_SIZE / (1024 * 1024)}MB）`,
          });
        }

        // 检查 MIME 类型
        if (mimetype && !ALLOWED_MIME_TYPES.has(mimetype)) {
          return reply.code(400).send({
            error: 'Unsupported Media Type',
            message: `不支持的文件类型: ${mimetype}`,
          });
        }

        // 读取文件内容（透传模式，不持久化存储）
        const buffer = await part.toBuffer();

        // 返回兼容 Pi adapter 的附件元数据
        const response: UploadResponse = {
          id: `attachment-${crypto.randomUUID()}`,
          filename: filename || 'unknown',
          mimeType: mimetype || 'application/octet-stream',
          size: buffer.length,
          status: 'ready',
        };

        return reply.send(response);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : '上传失败';
        return reply.code(500).send({
          error: 'Internal Server Error',
          message,
        });
      }
    },
  );
}
