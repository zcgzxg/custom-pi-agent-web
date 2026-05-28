/**
 * Basic Auth verification plugin.
 *
 * Checks the `Authorization` header for valid Basic Auth credentials.
 * Designed to be used as a preHandler on protected routes.
 *
 * Usage:
 *   fastify.get('/protected', { preHandler: fastify.verifyBasicAuth }, handler);
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import type { ServerConfig } from '../config.js';

declare module 'fastify' {
  interface FastifyInstance {
    verifyBasicAuth: (
      request: FastifyRequest,
      reply: FastifyReply,
      done: (err?: Error) => void,
    ) => void;
  }
}

interface AuthPluginOptions {
  config: ServerConfig;
}

export const authPlugin = fp(
  async (fastify: FastifyInstance, opts: AuthPluginOptions) => {
    const { config } = opts;

    fastify.decorate(
      'verifyBasicAuth',
      function verifyBasicAuth(
        this: FastifyInstance,
        request: FastifyRequest,
        reply: FastifyReply,
        done: (err?: Error) => void,
      ) {
        const authHeader = request.headers.authorization;
        if (!authHeader) {
          return reply.code(401).send({
            error: 'Unauthorized',
            message: 'Missing Authorization header',
          });
        }

        if (!authHeader.startsWith('Basic ')) {
          return reply.code(401).send({
            error: 'Unauthorized',
            message: 'Invalid Authorization header format. Expected Basic auth.',
          });
        }

        const base64Credentials = authHeader.slice('Basic '.length);
        let credentials: string;
        try {
          credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
        } catch {
          return reply.code(401).send({
            error: 'Unauthorized',
            message: 'Invalid credentials encoding',
          });
        }

        const separatorIndex = credentials.indexOf(':');
        if (separatorIndex === -1) {
          return reply.code(401).send({
            error: 'Unauthorized',
            message: 'Invalid credentials format',
          });
        }

        const [user, password] = [
          credentials.slice(0, separatorIndex),
          credentials.slice(separatorIndex + 1),
        ];

        if (user !== config.BASIC_AUTH_USER || password !== config.BASIC_AUTH_PASSWORD) {
          return reply.code(401).send({
            error: 'Unauthorized',
            message: 'Invalid username or password',
          });
        }

        // Credentials are valid, attach username to request for downstream use
        (request as any).authUser = user;
        done();
      },
    );
  },
  { name: 'auth-plugin' },
);
