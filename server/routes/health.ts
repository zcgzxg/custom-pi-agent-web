/**
 * Health check route module.
 *
 * GET /api/health - Returns server status.
 * Does NOT require authentication.
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export async function registerHealthRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get(
    '/api/health',
    {
      schema: {
        tags: ['health'],
        description: 'Server health check',
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              timestamp: { type: 'string', format: 'date-time' },
              uptime: { type: 'number' },
            },
          },
        },
      },
    },
    async (_request: FastifyRequest, reply: FastifyReply) => {
      return reply.send({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      });
    },
  );
}
