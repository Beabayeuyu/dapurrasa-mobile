const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('node:path');
const { env } = require('./config/env');
const { ping } = require('./config/db');
const requestId = require('./middleware/requestId');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

morgan.token('request-id', (req) => req.id);
app.use(requestId);
if (env.nodeEnv !== 'test') {
  app.use(
    morgan(
      env.isProduction
        ? ':remote-addr :method :url :status :response-time ms - :request-id'
        : ':method :url :status :response-time ms - :request-id'
    )
  );
}
app.use(
  helmet({
    // Gambar avatar diambil WebView dari origin lain (file:// atau http://10.0.2.2).
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: env.corsOrigins === '*' ? true : env.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 86400,
    optionsSuccessStatus: 204,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(
  '/uploads',
  express.static(path.resolve(__dirname, '../public/uploads'), {
    maxAge: '7d',
    immutable: true,
  })
);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      service: 'DapurRasa API',
      version: '1.0.0',
      docs: 'Lihat backend/README.md',
      health: '/health',
    },
    request_id: req.id,
  });
});

app.get('/health', async (req, res) => {
  try {
    await ping();
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        database: 'up',
        uptime_seconds: Math.round(process.uptime()),
      },
      request_id: req.id,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database tidak dapat dihubungi.',
      },
      request_id: req.id,
    });
  }
});

app.use('/api', apiLimiter, routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
