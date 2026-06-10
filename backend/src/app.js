const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const fileUpload = require('express-fileupload');

const healthRouter = require('./routes/health');
const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const categoriesRouter = require('./routes/categories');
const productsRouter = require('./routes/products');
const tryOnRouter = require('./routes/tryOn');
const { errorHandler, notFound } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  // File upload middleware for multipart/form-data requests
  app.use(
    fileUpload({
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      abortOnLimit: true,
    }),
  );

  app.get('/', (req, res) => {
    res.json({
      message: 'Try-on API is running',
      endpoints: ['/api/health', '/api/auth/register', '/api/auth/login', '/api/auth/me', '/api/profile', '/api/categories', '/api/products', '/api/try-on'],
    });
  });

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/try-on', tryOnRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
