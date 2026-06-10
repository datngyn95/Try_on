const express = require('express');

const prisma = require('../lib/prisma');

const router = express.Router();

router.get('/', async (req, res) => {
  const timestamp = new Date().toISOString();

  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.json({
      status: 'ok',
      service: 'try-on-api',
      timestamp,
      database: {
        status: 'ok',
      },
    });
  } catch (error) {
    return res.json({
      status: 'ok',
      service: 'try-on-api',
      timestamp,
      database: {
        status: 'degraded',
        message: 'Database is not fully initialized yet',
      },
    });
  }
});

module.exports = router;

