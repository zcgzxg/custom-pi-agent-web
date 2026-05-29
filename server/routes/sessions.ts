/**
 * 会话管理路由
 *
 * - GET    /api/sessions           获取会话列表
 * - POST   /api/sessions           创建新会话
 * - GET    /api/sessions/:id       获取单个会话详情
 * - DELETE /api/sessions/:id       删除会话
 * - POST   /api/sessions/:id/switch 切换到指定会话
 *
 * 所有路由均受 requireAuth 保护。
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

interface SessionParams {
  id: string;
}

interface SwitchBody {
  sessionId?: string;
}

export async function registerSessionRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /api/sessions — 获取会话列表
  fastify.get(
    '/api/sessions',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['sessions'],
        description: '获取所有会话列表（按更新时间倒序）',
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                createdAt: { type: 'number' },
                updatedAt: { type: 'number' },
                tokenStats: {
                  type: 'object',
                  properties: {
                    tokens: { type: 'number' },
                    cost: { type: 'number' },
                    currency: { type: 'string' },
                  },
                },
                model: { type: 'string' },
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
      const sessions = await adapter.listSessions();
      return reply.send(sessions);
    },
  );

  // POST /api/sessions — 创建新会话
  fastify.post(
    '/api/sessions',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['sessions'],
        description: '创建新会话',
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              createdAt: { type: 'number' },
              updatedAt: { type: 'number' },
              tokenStats: {
                type: 'object',
                properties: {
                  tokens: { type: 'number' },
                  cost: { type: 'number' },
                  currency: { type: 'string' },
                },
              },
              model: { type: 'string' },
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
      const session = await adapter.createSession();
      return reply.code(201).send(session);
    },
  );

  // GET /api/sessions/:id — 获取会话详情
  fastify.get(
    '/api/sessions/:id',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['sessions'],
        description: '获取指定会话详情',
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
              id: { type: 'string' },
              title: { type: 'string' },
              createdAt: { type: 'number' },
              updatedAt: { type: 'number' },
              tokenStats: {
                type: 'object',
                properties: {
                  tokens: { type: 'number' },
                  cost: { type: 'number' },
                  currency: { type: 'string' },
                },
              },
              model: { type: 'string' },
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
    async (request: FastifyRequest<{ Params: SessionParams }>, reply: FastifyReply) => {
      const adapter = (fastify as any).piAdapter;
      try {
        const session = await adapter.switchSession(request.params.id);
        return reply.send(session);
      } catch (err) {
        const appError = adapter.normalizeError(err);
        if (appError.code === 'SESSION_NOT_FOUND') {
          return reply.code(404).send({ error: 'Not Found', message: appError.message });
        }
        return reply.code(500).send({ error: 'Internal Error', message: appError.message });
      }
    },
  );

  // DELETE /api/sessions/:id — 删除会话
  fastify.delete(
    '/api/sessions/:id',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['sessions'],
        description: '删除指定会话',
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
    async (request: FastifyRequest<{ Params: SessionParams }>, reply: FastifyReply) => {
      const adapter = (fastify as any).piAdapter;
      try {
        await adapter.deleteSession(request.params.id);
        return reply.send({ message: '会话已删除' });
      } catch (err) {
        const appError = adapter.normalizeError(err);
        if (appError.code === 'SESSION_NOT_FOUND') {
          return reply.code(404).send({ error: 'Not Found', message: appError.message });
        }
        return reply.code(500).send({ error: 'Internal Error', message: appError.message });
      }
    },
  );

  fastify.get(
    '/api/sessions/:id/messages',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['sessions'],
        description: '获取指定会话的所有消息',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
          required: ['id'],
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                sessionId: { type: 'string' },
                role: { type: 'string' },
                content: { type: 'string' },
                status: { type: 'string' },
                attachments: { type: 'array' },
                createdAt: { type: 'number' },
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
    async (request: FastifyRequest<{ Params: SessionParams }>, reply: FastifyReply) => {
      const adapter = (fastify as any).piAdapter;
      try {
        const messages = await adapter.getMessages(request.params.id);
        return reply.send(messages);
      } catch (err) {
        const appError = adapter.normalizeError(err);
        if (appError.code === 'SESSION_NOT_FOUND') {
          return reply.code(404).send({ error: 'Not Found', message: appError.message });
        }
        return reply.code(500).send({ error: 'Internal Error', message: appError.message });
      }
    },
  );

  // POST /api/sessions/:id/switch — 切换到指定会话
  fastify.post(
    '/api/sessions/:id/switch',
    {
      preHandler: (fastify as any).requireAuth,
      schema: {
        tags: ['sessions'],
        description: '切换到指定会话',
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
              id: { type: 'string' },
              title: { type: 'string' },
              createdAt: { type: 'number' },
              updatedAt: { type: 'number' },
              tokenStats: {
                type: 'object',
                properties: {
                  tokens: { type: 'number' },
                  cost: { type: 'number' },
                  currency: { type: 'string' },
                },
              },
              model: { type: 'string' },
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
      request: FastifyRequest<{ Params: SessionParams; Body: SwitchBody }>,
      reply: FastifyReply,
    ) => {
      const adapter = (fastify as any).piAdapter;
      try {
        const session = await adapter.switchSession(request.params.id);
        return reply.send(session);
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
