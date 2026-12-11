const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const redis = require('../config/redis');
const { encodeBase62 } = require('../utils/base62');
const rateLimiter = require('../middleware/rateLimiter');
const requireAuth = require('../middleware/auth'); // <-- NEW

function isValidUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Added requireAuth right before rateLimiter
router.post('/shorten', requireAuth, rateLimiter({ limit: 20, windowMs: 60000 }), async (req, res) => {
  const { originalUrl, customAlias, expiresInDays } = req.body;

  if (!originalUrl || !isValidUrl(originalUrl)) {
    return res.status(400).json({ error: 'Please provide a valid http or https URL.' });
  }

  if (customAlias && !/^[a-zA-Z0-9_-]{3,16}$/.test(customAlias)) {
    return res.status(400).json({
      error: 'Custom alias must be 3-16 characters (letters, numbers, hyphens, underscores).',
    });
  }

  const expiresAt = expiresInDays
    ? new Date(Date.now() + Number(expiresInDays) * 24 * 60 * 60 * 1000)
    : null;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let shortCode = customAlias || null;
    const isCustom = Boolean(customAlias);

    // Now saves req.user.id into the user_id column
    const insertResult = await client.query(
      `INSERT INTO urls (short_code, original_url, user_id, is_custom_alias, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, created_at`,
      [shortCode, originalUrl, req.user.id, isCustom, expiresAt]
    );

    const { id, created_at } = insertResult.rows[0];

    if (!shortCode) {
      shortCode = encodeBase62(id);
      await client.query('UPDATE urls SET short_code = $1 WHERE id = $2', [shortCode, id]);
    }

    await client.query('COMMIT');

    await redis.set(`url:${shortCode}`, originalUrl, 'EX', 86400);

    return res.status(201).json({
      shortCode,
      shortUrl: `${process.env.BASE_URL}/${shortCode}`,
      originalUrl,
      expiresAt,
      createdAt: created_at,
    });
  } catch (err) {
    await client.query('ROLLBACK');

    if (err.code === '23505') {
      return res.status(409).json({ error: 'That custom alias is already taken.' });
    }

    console.error('Shorten error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  } finally {
    client.release();
  }
});

router.delete('/urls/:shortCode', requireAuth, async (req, res) => {
  const { shortCode } = req.params;

  try {
    // 1. Delete from PostgreSQL (only if it belongs to the logged-in user)
    const result = await pool.query(
      'DELETE FROM urls WHERE short_code = $1 AND user_id = $2 RETURNING short_code',
      [shortCode, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short link not found.' });
    }

    // 2. Immediately invalidate the Redis cache so the link stops working right away
    await redis.del(`url:${shortCode}`);

    return res.json({ message: 'Short link deleted successfully.', shortCode });
  } catch (err) {
    console.error('Delete URL error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;