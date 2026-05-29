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

      let raw = reply.raw;
      let headersSent = false;

      try {
        reply.hijack();
        raw.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no',
        });
        raw.flushHeaders();
        headersSent = true;

        const stream = adapter.prompt(sessionId, message, attachments);

        for await (const event of stream) {
          const ssePayload = formatSSE(event);
          raw.write(ssePayload);

          if (event.type === 'complete' || event.type === 'error') {
            raw.end();
            return;
          }
        }

        raw.write('event: done\ndata: {}\n\n');
        raw.end();
      } catch (err) {
        const appError: AppError = adapter.normalizeError(err);

        if (headersSent) {
          const errorEvt: RuntimeEvent = {
            type: 'error',
            data: { code: appError.code, message: appError.message },
          };
          raw.write(formatSSE(errorEvt));
          raw.write('event: done\ndata: {}\n\n');
          raw.end();
        } else {
          const statusCode = mapErrorCodeToStatus(appError.code);
          reply.code(statusCode).send({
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
