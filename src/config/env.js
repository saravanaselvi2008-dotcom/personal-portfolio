const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const DEFAULT_DB_DIR = process.env.VERCEL
  ? '/tmp'
  : path.join(__dirname, '..', '..', 'data');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  sqlitePath: (process.env.SQLITE_PATH || path.join(DEFAULT_DB_DIR, 'portfolio.db')).trim(),
  adminKey: (process.env.ADMIN_KEY || '').trim()
};
