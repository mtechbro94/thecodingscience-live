import { env } from './config/env.js';
import { startServer } from './runtime.js';

await startServer({ port: env.API_PORT });
