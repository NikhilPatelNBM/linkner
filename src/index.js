require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./config/db');
const redis = require('./config/redis');
const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');
const { startAnalyticsWorker } = require('./workers/analyticsWorker');
const analyticsRoutes = require('./routes/analyticsRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api', urlRoutes);
app.use('/', redirectRoutes);
app.use('/api', analyticsRoutes);
app.use('/api/auth', authRoutes);
app.set('trust proxy', 1);

// Health check to verify Postgres + Redis connections
app.get('/health', async (req, res) => {
  try {
    const dbRes = await pool.query('SELECT NOW()');
    const redisPing = await redis.ping();
    res.json({
      status: 'ok',
      postgres: dbRes.rows[0].now,
      redis: redisPing,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));

startAnalyticsWorker();