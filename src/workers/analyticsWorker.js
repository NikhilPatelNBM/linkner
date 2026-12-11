const pool = require('../config/db');
const redis = require('../config/redis');
const { parseClickEvent } = require('../utils/analyticsHelper');

const QUEUE_KEY = 'analytics:queue';
const BATCH_SIZE = 50;
const POLL_INTERVAL_MS = 5000;

async function processBatch() {
  try {
    // Pop up to 50 queued click events in one Redis call
    const rawItems = await redis.lpop(QUEUE_KEY, BATCH_SIZE);
    if (!rawItems || rawItems.length === 0) return;

    const events = rawItems.map((item) => parseClickEvent(JSON.parse(item)));

    // Build a single parameterized bulk INSERT query
    const values = [];
    const placeholders = events.map((ev, idx) => {
      const base = idx * 9;
      values.push(
        ev.shortCode,
        ev.clickedAt,
        ev.country,
        ev.city,
        ev.deviceType,
        ev.browser,
        ev.os,
        ev.referrer,
        ev.visitorHash
      );
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9})`;
    });

    const query = `
      INSERT INTO click_events
        (short_code, clicked_at, country, city, device_type, browser, os, referrer, visitor_hash)
      VALUES ${placeholders.join(', ')}
    `;

    await pool.query(query, values);
    console.log(`Analytics worker: inserted ${events.length} click(s)`);
  } catch (err) {
    console.error('Analytics worker error:', err.message);
  }
}

function startAnalyticsWorker() {
  console.log('Analytics worker started (polling every 5s)');
  setInterval(processBatch, POLL_INTERVAL_MS);
}

module.exports = { startAnalyticsWorker };