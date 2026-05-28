/**
 * Fastify server entry point.
 *
 * Sets up:
 * - Health check: GET /api/health (public)
 * - Auth: POST /api/auth/login, POST /api/auth/logout
 * - CORS for frontend dev server
 * - Request logging
 * - Basic Auth protection via session middleware (for future protected routes)
 * - Static file serving for the built frontend
 * - Pi Agent adapter (swappable between MockPiAdapter and real SDK adapter)
 */
import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import fastifyAuth from '@fastify/auth';
import fastifyMultipart from '@fastify/multipart';
import path from 'path';
import { fileURLToPath } from 'url';

import { loadConfig, type ServerConfig } from './config.js';
import { loggingPlugin } from './plugins/logger.js';
import { authPlugin } from './plugins/auth.js';
import { registerAllRoutes } from './routes/index.js';
import { validateSession, type Session } from './plugins/session.js';

// ---------------------------------------------------------------------------
// Pi Adapter initialization — swap between Mock and real SDK here.
//
// Currently uses MockPiAdapter for UI development and testing.
// To switch to the real SDK adapter:
//   1. Implement RealSdkAdapter in src/server/adapters/pi/sdk-adapter.ts
//   2. Change the import and instantiation below.
// ---------------------------------------------------------------------------
import { MockPiAdapter } from './adapters/pi/mock-adapter.js';
import type { PiAdapter } from './adapters/pi/types.js';

const piAdapter: PiAdapter = new MockPiAdapter();
// TODO: Replace with real SDK adapter when ready:
// const piAdapter: PiAdapter = new RealSdkAdapter({ /* config */ });
// ---------------------------------------------------------------------------

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = loadConfig();

const fastify = Fastify({
  logger: {
    transport:
      config.NODE_ENV === 'production'
        ? {
            target: 'pino-pretty',
            options: {
              translateTime: 'HH:MM:ss Z',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
  },
});

// Attach config to the fastify instance so route modules can read it
(fastify as any).config = config;

async function main() {
  // 1. Register logging plugin (method/path/status/duration)
  await fastify.register(loggingPlugin);

  // 2. Register CORS for frontend dev server
  await fastify.register(cors, {
    origin: [config.FRONTEND_DEV_URL],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Authorization'],
    credentials: true,
  });

  // 3. Register auth plugin (provides fastify.verifyBasicAuth decorator)
  await fastify.register(authPlugin, { config });

  // 3.5. Register multipart plugin for file uploads (max 10MB)
  await fastify.register(fastifyMultipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
    },
  });

  // 4. Register @fastify/auth for preHandler composition
  await fastify.register(fastifyAuth);

  // 5. Serve static files from the frontend build directory (production)
  const distDir = path.resolve(__dirname, '..', 'dist');
  await fastify.register(fastifyStatic, {
    root: distDir,
    prefix: '/',
    decorateReply: false,
  });

  // 6. Create a reusable auth preHandler for future protected API routes.
  //    Checks for Bearer session token first, falls back to Basic Auth.
  //    Future route modules should use this as their preHandler.
  const requireAuth = fastify.auth([
    async (
      request: any,
      reply: any,
      done: (err?: Error) => void,
    ) => {
      const authHeader = request.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.slice('Bearer '.length);
        const session: Session | null = validateSession(token);
        if (session) {
          return done();
        }
        return reply.code(401).send({
          error: 'Unauthorized',
          message: 'Invalid or expired session token',
        });
      }
      done(new Error('Not a Bearer token'));
    },
    async (
      request: any,
      reply: any,
      done: (err?: Error) => void,
    ) => {
      fastify.verifyBasicAuth(request, reply, done);
    },
  ]);

  // Attach the reusable auth preHandler to the instance for future route modules
  fastify.decorate('requireAuth', requireAuth);

  // Attach the Pi Adapter instance for route modules to use
  fastify.decorate('piAdapter', piAdapter);

  // 7. Register all route modules
  await registerAllRoutes(fastify);

  // 8. SPA fallback: serve index.html for any non-API route that doesn't match a static file
  fastify.setNotFoundHandler(async (request, reply) => {
    // API routes that don't match should return 404 JSON
    if (request.url.startsWith('/api/')) {
      return reply.code(404).send({
        error: 'Not Found',
        message: `Route ${request.method} ${request.url} not found`,
      });
    }
    // For SPA routing, serve index.html
    return reply.sendFile('index.html');
  });

  // 9. Start the server
  try {
    await fastify.listen({ port: config.PORT, host: '0.0.0.0' });
    fastify.log.info(`Server listening on http://0.0.0.0:${config.PORT}`);
    fastify.log.info(`Environment: ${config.NODE_ENV}`);
    fastify.log.info(`CORS allowed origin: ${config.FRONTEND_DEV_URL}`);
    fastify.log.info('Basic Auth: ENABLED');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main();
