/**
 * Server configuration - loaded from environment variables and validated with zod.
 *
 * Fails at startup with a clear error if required credentials are missing,
 * preventing unauthenticated access from running the server.
 */
import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from project root (parent of server/)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

/**
 * Configuration schema.
 *
 * - BASIC_AUTH_USER and BASIC_AUTH_PASSWORD are required and must be non-empty strings.
 * - PORT defaults to 3000 if not provided.
 * - FRONTEND_DEV_URL defaults to http://localhost:5173 (Vite dev server).
 * - NODE_ENV defaults to 'development'.
 */
const configSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  FRONTEND_DEV_URL: z.string().url().default('http://localhost:5173'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  BASIC_AUTH_USER: z.string().min(1, {
    message:
      'BASIC_AUTH_USER is not set or is empty. Set it in .env or your environment to protect the server.',
  }),
  BASIC_AUTH_PASSWORD: z.string().min(1, {
    message:
      'BASIC_AUTH_PASSWORD is not set or is empty. Set it in .env or your environment to protect the server.',
  }),
});

export type ServerConfig = z.infer<typeof configSchema>;

/**
 * Parse and validate the server configuration from process.env.
 *
 * Throws a descriptive error if required values are missing,
 * which stops the server from starting without credentials.
 */
export function loadConfig(): ServerConfig {
  const result = configSchema.safeParse({
    PORT: process.env.PORT,
    FRONTEND_DEV_URL: process.env.FRONTEND_DEV_URL,
    NODE_ENV: process.env.NODE_ENV,
    BASIC_AUTH_USER: process.env.BASIC_AUTH_USER,
    BASIC_AUTH_PASSWORD: process.env.BASIC_AUTH_PASSWORD,
  });

  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.message}`).join('\n');
    throw new Error(
      `Server configuration error:\n\n${issues}\n\nCopy .env.example to .env and fill in the required values.`,
    );
  }

  return result.data;
}
