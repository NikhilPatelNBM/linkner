const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const redis = require('../config/redis');

const QUEUE_KEY = 'analytics:queue';

function enqueueClick(req, shortCode) {
  const payload = JSON.stringify({
    shortCode,
    ip: req.ip || req.socket.remoteAddress || '',
    userAgent: req.get('user-agent') || '',
    referrer: req.get('referer') || 'Direct',
    clickedAt: new Date().toISOString(),
  });

  // Fire-and-forget: never block or crash the user's redirect if Redis hiccups
  redis.lpush(QUEUE_KEY, payload).catch((err) => {
    console.error('Failed to enqueue click event:', err.message);
  });
}

router.get('/:shortCode', async (req, res) => {
  const { shortCode } = req.params;

  if (!/^[a-zA-Z0-9_-]{3,16}$/.test(shortCode)) {
    return res.status(404).json({ error: 'Short link not found.' });
  }

  const cacheKey = `url:${shortCode}`;

  try {
    // 1. Check Redis Cache First
    const cachedUrl = await redis.get(cacheKey);
    if (cachedUrl) {
      enqueueClick(req, shortCode);
      return res.redirect(302, cachedUrl);
    }

    // 2. Cache Miss -> Query PostgreSQL
    const result = await pool.query(
      'SELECT original_url, expires_at FROM urls WHERE short_code = $1',
      [shortCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short link not found.' });
    }

    const { original_url, expires_at } = result.rows[0];

    if (expires_at && new Date(expires_at) < new Date()) {
      return res.status(410).json({ error: 'This short link has expired.' });
    }

    let ttlSeconds = 86400;
    if (expires_at) {
      const remainingSeconds = Math.floor((new Date(expires_at) - Date.now()) / 1000);
      ttlSeconds = Math.min(ttlSeconds, Math.max(1, remainingSeconds));
    }

    await redis.set(cacheKey, original_url, 'EX', ttlSeconds);

    enqueueClick(req, shortCode);
    return res.redirect(302, original_url);
  } catch (err) {
    console.error('Redirect error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;