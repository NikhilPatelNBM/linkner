const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const requireAuth = require('../middleware/auth'); // <-- NEW

// 1. List ONLY the logged-in user's shortened URLs
router.get('/urls', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         u.short_code,
         u.original_url,
         u.is_custom_alias,
         u.expires_at,
         u.created_at,
         COUNT(c.id)::INT AS total_clicks
       FROM urls u
       LEFT JOIN click_events c ON u.short_code = c.short_code
       WHERE u.user_id = $1
       GROUP BY u.id
       ORDER BY u.created_at DESC
       LIMIT 50`,
      [req.user.id] // <-- Filters by logged-in user
    );

    res.json({ urls: result.rows });
  } catch (err) {
    console.error('List URLs error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// 2. Get detailed analytics ONLY if the link belongs to the logged-in user
router.get('/analytics/:shortCode', requireAuth, async (req, res) => {
  const { shortCode } = req.params;
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 90);

  try {
    // Verify the link exists AND belongs to req.user.id
    const urlResult = await pool.query(
      'SELECT short_code, original_url, expires_at, created_at FROM urls WHERE short_code = $1 AND user_id = $2',
      [shortCode, req.user.id]
    );

    if (urlResult.rows.length === 0) {
      return res.status(404).json({ error: 'Short link not found.' });
    }

    const [summaryRes, timelineRes, countriesRes, devicesRes, browsersRes, referrersRes] =
      await Promise.all([
        pool.query(
          `SELECT
             COUNT(*)::INT AS total_clicks,
             COUNT(DISTINCT visitor_hash)::INT AS unique_clicks
           FROM click_events
           WHERE short_code = $1
             AND clicked_at >= NOW() - ($2 || ' days')::INTERVAL`,
          [shortCode, days]
        ),
        pool.query(
          `SELECT
             TO_CHAR(DATE_TRUNC('day', clicked_at), 'YYYY-MM-DD') AS date,
             COUNT(*)::INT AS clicks,
             COUNT(DISTINCT visitor_hash)::INT AS unique_clicks
           FROM click_events
           WHERE short_code = $1
             AND clicked_at >= NOW() - ($2 || ' days')::INTERVAL
           GROUP BY 1
           ORDER BY 1 ASC`,
          [shortCode, days]
        ),
        pool.query(
          `SELECT country AS name, COUNT(*)::INT AS count
           FROM click_events
           WHERE short_code = $1
             AND clicked_at >= NOW() - ($2 || ' days')::INTERVAL
           GROUP BY country
           ORDER BY count DESC
           LIMIT 10`,
          [shortCode, days]
        ),
        pool.query(
          `SELECT device_type AS name, COUNT(*)::INT AS count
           FROM click_events
           WHERE short_code = $1
             AND clicked_at >= NOW() - ($2 || ' days')::INTERVAL
           GROUP BY device_type
           ORDER BY count DESC`,
          [shortCode, days]
        ),
        pool.query(
          `SELECT browser AS name, COUNT(*)::INT AS count
           FROM click_events
           WHERE short_code = $1
             AND clicked_at >= NOW() - ($2 || ' days')::INTERVAL
           GROUP BY browser
           ORDER BY count DESC
           LIMIT 10`,
          [shortCode, days]
        ),
        pool.query(
          `SELECT referrer AS name, COUNT(*)::INT AS count
           FROM click_events
           WHERE short_code = $1
             AND clicked_at >= NOW() - ($2 || ' days')::INTERVAL
           GROUP BY referrer
           ORDER BY count DESC
           LIMIT 10`,
          [shortCode, days]
        ),
      ]);

    res.json({
      link: urlResult.rows[0],
      rangeDays: days,
      summary: summaryRes.rows[0],
      timeline: timelineRes.rows,
      countries: countriesRes.rows,
      devices: devicesRes.rows,
      browsers: browsersRes.rows,
      referrers: referrersRes.rows,
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;