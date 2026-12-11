const path = require('node:path');
const express = require('express');
const config = require('./config/env');
const { createDatabase } = require('./db/database');
const { createApiRouter } = require('./routes/api');

async function createApp(options = {}) {
  const db = options.db || createDatabase({
    databaseUrl: options.databaseUrl,
    sqlitePath: options.sqlitePath
  });

  await db.init();

  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  app.use('/api', createApiRouter(db, {
    adminKey: options.adminKey !== undefined ? options.adminKey : config.adminKey
  }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return { app, db };
}

module.exports = { createApp };
