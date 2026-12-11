const config = require('./src/config/env');
const { createApp } = require('./src/app');

async function start() {
  const { app, db } = await createApp();
  const server = app.listen(config.port, () => {
    console.log(`Personal Portfolio running at http://localhost:${config.port} (DB: ${db.engine})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
