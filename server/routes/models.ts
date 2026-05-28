/**
 * 模型管理路由
 *
 * - GET  /api/models             获取可用模型列表
 * - POST /api/models/switch      切换指定会话使用的模型
 *
 * 所有路由均受 requireAuth 保护。
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

interface SwitchModelBody {
  sessionId: string;
  modelId: string;
}

export async function registerModelRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /api/models — 获取可用模型列表
  fastify.get(
    '/api/models',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['models'],
        description: '获取所有可用模型列表',
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                provider: { type: 'string' },
                isDefault: { type: 'boolean' },
              },
            },
          },
          401: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (_request: FastifyRequest, reply: FastifyReply) => {
      const adapter = (fastify as any).piAdapter;
      const models = await adapter.getModels();
      return reply.send(models);
    },
  );

  // POST /api/models/switch — 切换会话使用的模型
  fastify.post(
    '/api/models/switch',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['models'],
        description: '切换指定会话使用的模型',
        body: {
          type: 'object',
          properties: {
            sessionId: { type: 'string' },
            modelId: { type: 'string' },
          },
          required: ['sessionId', 'modelId'],
        },
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              modelId: { type: 'string' },
            },
          },
          400: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
          401: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
          404: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (
      request: FastifyRequest<{ Body: SwitchModelBody }>,
      reply: FastifyReply,
    ) => {
      const adapter = (fastify as any).piAdapter;
      const { sessionId, modelId } = request.body;

      if (!sessionId || !modelId) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: '缺少 sessionId 或 modelId',
        });
      }

      try {
        await adapter.setModel(sessionId, modelId);
        return reply.send({ message: '模型已切换', modelId });
      } catch (err) {
        const appError = adapter.normalizeError(err);
        if (appError.code === 'SESSION_NOT_FOUND') {
          return reply.code(404).send({ error: 'Not Found', message: appError.message });
        }
        if (appError.code === 'MODEL_NOT_FOUND') {
          return reply.code(404).send({ error: 'Not Found', message: appError.message });
        }
        return reply.code(500).send({ error: 'Internal Error', message: appError.message });
      }
    },
  );
}
