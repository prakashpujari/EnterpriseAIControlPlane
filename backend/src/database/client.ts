import { Pool } from 'pg';
import { env } from '../config';
import { logger } from '../utils/logger';

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err: Error) => {
  logger.error({ error: err.message }, 'Unexpected database error');
  process.exit(-1);
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
pool.on('notice' as any, (notice: any) => {
  logger.debug({ notice: notice.message }, 'PostgreSQL notice');
});

export class DatabaseClient {
  static async query(text: string, params?: any[]) {
    const start = Date.now();
    try {
      const result = await pool.query(text, params);
      const duration = Date.now() - start;
      logger.debug({ text, duration, rows: result.rowCount }, 'Query executed');
      return result;
    } catch (error) {
      logger.error({ error, text }, 'Query error');
      throw error;
    }
  }

  static async transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}