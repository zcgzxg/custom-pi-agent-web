/**
 * 统计信息路由
 *
 * - GET  /api/sessions/:id/stats   获取指定会话的 Token 使用统计
 *
 * 受 requireAuth 保护。
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

interface StatsParams {
  id: string;
}

export async function registerStatsRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /api/sessions/:id/stats
  fastify.get(
    '/api/sessions/:id/stats',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['stats'],
        description: '获取指定会话的 Token 使用统计',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
          required: ['id'],
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tokens: { type: 'number' },
              cost: { type: 'number' },
              currency: { type: 'string' },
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
    async (request: FastifyRequest<{ Params: StatsParams }>, reply: FastifyReply) => {
      const adapter = (fastify as any).piAdapter;
      try {
        const stats = await adapter.getSessionStats(request.params.id);
        return reply.send(stats);
      } catch (err) {
        const appError = adapter.normalizeError(err);
        if (appError.code === 'SESSION_NOT_FOUND') {
          return reply.code(404).send({ error: 'Not Found', message: appError.message });
        }
        return reply.code(500).send({ error: 'Internal Error', message: appError.message });
      }
    },
  );
}
