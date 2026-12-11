const crypto = require('crypto');
const { UAParser } = require('ua-parser-js');
const geoip = require('geoip-lite');

function generateVisitorHash(ip, userAgent) {
  // Salt rotates automatically every UTC day so users cannot be tracked across days
  const today = new Date().toISOString().slice(0, 10);
  const secret = process.env.ANALYTICS_SALT || 'default-dev-salt';

  return crypto
    .createHash('sha256')
    .update(`${ip}|${userAgent}|${today}|${secret}`)
    .digest('hex');
}

function parseClickEvent(rawEvent) {
  const { shortCode, ip, userAgent, referrer, clickedAt } = rawEvent;

  // 1. GeoIP lookup in memory (returns null for localhost IPs like 127.0.0.1 / ::1)
  const cleanIp = (ip || '').replace(/^::ffff:/, '');
  const geo = geoip.lookup(cleanIp);

  // 2. Parse User-Agent for device, browser, and OS
  const parser = new UAParser(userAgent || '');
  const ua = parser.getResult();
  const deviceType = ua.device.type || 'desktop'; // ua-parser leaves desktop undefined

  // 3. Generate daily rotating visitor hash, then discard raw IP
  const visitorHash = generateVisitorHash(cleanIp, userAgent || '');

  return {
    shortCode,
    clickedAt: clickedAt || new Date().toISOString(),
    country: geo?.country || 'Unknown',
    city: geo?.city || 'Unknown',
    deviceType,
    browser: ua.browser.name || 'Unknown',
    os: ua.os.name || 'Unknown',
    referrer: referrer || 'Direct',
    visitorHash,
  };
}

module.exports = { parseClickEvent };