/**
 * Auth route module.
 *
 * POST /api/auth/login  - Authenticates with Basic Auth credentials and returns a session token.
 * POST /api/auth/logout - Destroys the current session.
 *
 * The login endpoint accepts Basic Auth via Authorization header OR JSON body with user/password.
 * The logout endpoint requires a valid session token via Authorization: Bearer <token>.
 */
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { createSession, validateSession, destroySession } from '../plugins/session.js';
import type { ServerConfig } from '../config.js';

interface LoginBody {
  user?: string;
  password?: string;
}

/**
 * Verify credentials against the server config.
 */
function verifyCredentials(
  user: string | undefined,
  password: string | undefined,
  config: ServerConfig,
): boolean {
  if (!user || !password) return false;
  return user === config.BASIC_AUTH_USER && password === config.BASIC_AUTH_PASSWORD;
}

/**
 * Parse Basic Auth credentials from the Authorization header.
 */
function parseBasicAuth(authHeader: string | undefined): [string, string] | null {
  if (!authHeader?.startsWith('Basic ')) return null;

  const base64Credentials = authHeader.slice('Basic '.length);
  let credentials: string;
  try {
    credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
  } catch {
    return null;
  }

  const separatorIndex = credentials.indexOf(':');
  if (separatorIndex === -1) return null;

  return [credentials.slice(0, separatorIndex), credentials.slice(separatorIndex + 1)];
}

export async function registerAuthRoutes(fastify: FastifyInstance): Promise<void> {
  const config = (fastify as any).config as ServerConfig;

  // POST /api/auth/login
  fastify.post(
    '/api/auth/login',
    {
      schema: {
        tags: ['auth'],
        description: 'Authenticate and receive a session token',
        body: {
          type: 'object',
          properties: {
            user: { type: 'string' },
            password: { type: 'string' },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              token: { type: 'string' },
              expiresAt: { type: 'number' },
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
    async (request: FastifyRequest<{ Body: LoginBody }>, reply: FastifyReply) => {
      let user: string | undefined;
      let password: string | undefined;

      // Try Basic Auth header first
      const basicCredentials = parseBasicAuth(request.headers.authorization);
      if (basicCredentials) {
        [user, password] = basicCredentials;
      } else {
        // Fall back to JSON body
        const body = request.body;
        user = body?.user;
        password = body?.password;
      }

      if (!verifyCredentials(user, password, config)) {
        return reply.code(401).send({
          error: 'Unauthorized',
          message: 'Invalid username or password',
        });
      }

      const session = createSession();
      return reply.send({
        token: session.token,
        expiresAt: session.expiresAt,
      });
    },
  );

  // POST /api/auth/logout
  fastify.post(
    '/api/auth/logout',
    {
      schema: {
        tags: ['auth'],
        description: 'Destroy current session',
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
        },
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const authHeader = request.headers.authorization;
      if (!authHeader?.startsWith('Bearer ')) {
        return reply.code(401).send({
          error: 'Unauthorized',
          message: 'Missing or invalid Authorization header. Expected Bearer <token>',
        });
      }

      const token = authHeader.slice('Bearer '.length);
      const session = validateSession(token);
      if (!session) {
        return reply.code(401).send({
          error: 'Unauthorized',
          message: 'Invalid or expired session token',
        });
      }

      destroySession(token);
      return reply.send({
        message: 'Session destroyed',
      });
    },
  );
}
