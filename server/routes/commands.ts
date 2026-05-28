/**
 * 命令发现路由
 *
 * - GET  /api/commands   获取 Pi Agent 支持的命令列表
 *
 * 受 requireAuth 保护。
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export async function registerCommandRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /api/commands — 获取命令列表
  fastify.get(
    '/api/commands',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['commands'],
        description: '获取 Pi Agent 支持的命令列表',
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                description: { type: 'string' },
                category: { type: 'string' },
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
      const commands = await adapter.getCommands();
      return reply.send(commands);
    },
  );
}
