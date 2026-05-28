/**
 * Request logging plugin for Fastify.
 *
 * Logs each incoming request with method, path, status code, and duration
 * in a structured format.
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyReply {
    startTime: number;
  }
}

export const loggingPlugin = fp(async (fastify: FastifyInstance) => {
  // Attach timestamp to request start
  fastify.addHook('onRequest', (request: FastifyRequest, reply: FastifyReply, done) => {
    reply.startTime = Date.now();
    done();
  });

  // Log after response is finished
  fastify.addHook('onResponse', (request: FastifyRequest, reply: FastifyReply) => {
    const duration = reply.startTime ? Date.now() - reply.startTime : 0;
    const method = request.method;
    const url = request.url;
    const statusCode = reply.statusCode;

    // Color-coded log for readability in terminal
    const statusColor =
      statusCode >= 500
        ? '\x1b[31m' // red
        : statusCode >= 400
          ? '\x1b[33m' // yellow
          : statusCode >= 300
            ? '\x1b[36m' // cyan
            : '\x1b[32m'; // green

    fastify.log.info(
      `${method.padEnd(6)} ${url.padEnd(35)} ${statusColor}${String(statusCode).padEnd(3)}\x1b[0m ${duration}ms`,
    );
  });
});
