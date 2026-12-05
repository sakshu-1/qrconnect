// MIGRATION RUNNER: `npm run migrate`
// Applies every .sql file in db/migrations/<module>/ in name order, once. Safe to run many times.
// To change the database: add a NEW file like 0002_add_x.sql. Never edit an applied file.
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { Pool } from 'pg';
import { config } from '../config/config';

async function main() {
  const pool = new Pool({ connectionString: config.databaseUrl });
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    module text NOT NULL, file text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (module, file))`);
  const root = join(process.cwd(), 'db', 'migrations');
  for (const mod of readdirSync(root).sort()) {
    const dir = join(root, mod);
    const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
      const done = await pool.query('SELECT 1 FROM schema_migrations WHERE module=$1 AND file=$2', [mod, file]);
      if (done.rowCount) continue;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(readFileSync(join(dir, file), 'utf8'));
        await client.query('INSERT INTO schema_migrations(module, file) VALUES ($1,$2)', [mod, file]);
        await client.query('COMMIT');
        console.log(`applied ${mod}/${file}`);
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }
  }
  await pool.end();
  console.log('migrations up to date');
}
main().catch((e) => { console.error(e); process.exit(1); });
