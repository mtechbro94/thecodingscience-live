import pg from 'pg';
import { databaseUrl } from '../config/env.js';

/** Small raw pg pool for the session store (Knex keeps its own pool for queries). */
export const pgPool = new pg.Pool({ connectionString: databaseUrl, max: 5 });
