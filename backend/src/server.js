const app = require('./app');
const { env } = require('./config/env');
const { ping, pool } = require('./config/db');

async function start() {
  try {
    await ping();
    console.log(`[db] Terhubung ke database "${env.db.database}" di ${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.error(`[db] Gagal terhubung: ${error.message}`);
    if (env.isProduction) {
      console.error('[db] Server dihentikan karena database tidak tersedia.');
      process.exit(1);
    }
    console.warn('[db] Server tetap dijalankan dalam mode development. Endpoint /health akan melaporkan 503.');
  }

  const server = app.listen(env.port, () => {
    console.log(`[api] DapurRasa API berjalan di http://localhost:${env.port}`);
    console.log(`[api] Health check: http://localhost:${env.port}/health`);
  });

  let shuttingDown = false;

  function shutdown(signal) {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`[api] Menerima ${signal}, menutup server...`);

    server.close(async () => {
      try {
        await pool.end();
      } finally {
        process.exit(0);
      }
    });

    setTimeout(() => {
      console.error('[api] Penutupan melebihi batas waktu, keluar paksa.');
      process.exit(1);
    }, 10_000).unref();
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
