import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

/**
 * @fileoverview This file contains the database connection setup.
 * It uses neon serverless postgres and drizzle orm.
 */

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

/**
 * The database connection pool.
 * @type {Pool}
 */
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/**
 * The drizzle orm instance.
 * @type {drizzle}
 */
export const db = drizzle({ client: pool, schema });