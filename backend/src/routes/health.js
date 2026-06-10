const express = require('express');
const supabase = require('../lib/supabase');

const router = express.Router();

router.get('/', async (req, res) => {
  const timestamp = new Date().toISOString();

  try {
    const { error } = await supabase.from('users').select('id').limit(1);
    if (error) throw error;

    return res.json({
      status: 'ok',
      service: 'try-on-api',
      timestamp,
      database: { status: 'ok' },
    });
  } catch {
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
