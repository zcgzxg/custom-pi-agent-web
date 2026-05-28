/**
 * 聊天流式路由
 *
 * - POST /api/sessions/:id/chat    发送消息并接收 SSE 流式响应
 *
 * 受 requireAuth 保护。
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import type { RuntimeEvent, Attachment, AppError } from '../shared/types/index.js';

interface ChatParams {
  id: string;
}

interface ChatBody {
  message: string;
  attachments?: Attachment[];
}

export async function registerChatRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /api/sessions/:id/chat — 流式聊天
  fastify.post(
    '/api/sessions/:id/chat',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        description: '发送消息并接收 SSE 流式响应',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
          required: ['id'],
        },
        body: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            attachments: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  filename: { type: 'string' },
                  mimeType: { type: 'string' },
                  size: { type: 'number' },
                  previewUrl: { type: 'string' },
                  status: { type: 'string' },
                },
              },
            },
          },
          required: ['message'],
        },
      },
    },
    async (
      request: FastifyRequest<{ Params: ChatParams; Body: ChatBody }>,
      reply: FastifyReply,
    ) => {
      const adapter = (fastify as any).piAdapter;
      const { id: sessionId } = request.params;
      const { message, attachments } = request.body;

      try {
        // 设置 SSE 响应头
        const stream = adapter.prompt(sessionId, message, attachments);

        reply.raw.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no', // 禁用 nginx 缓冲
        });
        reply.raw.flushHeaders();

        // 遍历异步迭代器，逐事件推送
        for await (const event of stream) {
          const ssePayload = formatSSE(event);
          reply.raw.write(ssePayload);
        }

        // 流结束，发送 done 事件
        reply.raw.write('event: done\ndata: {}\n\n');
        reply.raw.end();
      } catch (err) {
        const appError: AppError = adapter.normalizeError(err);

        // 如果响应头已发送（流式过程中出错），通过事件发送错误
        if (reply.raw.headersSent) {
          const errorEvt: RuntimeEvent = {
            type: 'error',
            data: { code: appError.code, message: appError.message },
          };
          reply.raw.write(formatSSE(errorEvt));
          reply.raw.write('event: done\ndata: {}\n\n');
          reply.raw.end();
        } else {
          // 尚未发送响应头，返回 JSON 错误
          const statusCode = mapErrorCodeToStatus(appError.code);
          return reply.code(statusCode).send({
            error: appError.code,
            message: appError.message,
          });
        }
      }
    },
  );
}

/**
 * 将 RuntimeEvent 格式化为 SSE 文本格式。
 *
 * SSE 格式:
 *   event: <type>
 *   data: <json>
 *
 * 空行分隔。
 */
function formatSSE(event: RuntimeEvent): string {
  const data = JSON.stringify(event.data);
  return `event: ${event.type}\ndata: ${data}\n\n`;
}

/**
 * 将适配器错误码映射为 HTTP 状态码。
 */
function mapErrorCodeToStatus(code: string): number {
  switch (code) {
    case 'SESSION_NOT_FOUND':
      return 404;
    case 'MODEL_NOT_FOUND':
      return 404;
    case 'RUN_ALREADY_ACTIVE':
      return 409; // Conflict
    case 'INVALID_INPUT':
      return 400;
    case 'ABORTED':
      return 499; // Client Closed Request (nginx convention)
    default:
      return 500;
  }
}
