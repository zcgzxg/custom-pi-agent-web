/**
 * Typed route registration entry point.
 *
 * All route modules export a register function matching this type.
 * The register function takes a FastifyInstance and returns void or a Promise<void>.
 */
import type { FastifyInstance } from 'fastify';

/**
 * Standard route registration function signature.
 * Each route module should export a function with this type.
 */
export type RouteRegistrationFn = (fastify: FastifyInstance) => Promise<void> | void;

/**
 * Import and register all route modules with the Fastify instance.
 *
 * Add new route modules here by importing and calling their register function.
 */
import { registerHealthRoutes } from './health.js';
import { registerAuthRoutes } from './auth.js';
import { registerSessionRoutes } from './sessions.js';
import { registerModelRoutes } from './models.js';
import { registerCommandRoutes } from './commands.js';
import { registerStatsRoutes } from './stats.js';
import { registerChatRoutes } from './chat.js';
import { registerUploadRoutes } from './uploads.js';

export async function registerAllRoutes(fastify: FastifyInstance): Promise<void> {
  await registerHealthRoutes(fastify);
  await registerAuthRoutes(fastify);
  await registerSessionRoutes(fastify);
  await registerModelRoutes(fastify);
  await registerCommandRoutes(fastify);
  await registerStatsRoutes(fastify);
  await registerChatRoutes(fastify);
  await registerUploadRoutes(fastify);
}
