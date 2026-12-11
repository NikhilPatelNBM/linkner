const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, isDemo: user.is_demo },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// 1. Sign Up
router.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Valid email and password (min 6 chars) required.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, is_demo)
       VALUES ($1, $2, FALSE)
       RETURNING id, email, is_demo, created_at`,
      [email.toLowerCase().trim(), passwordHash]
    );

    const user = result.rows[0];
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    console.error('Register error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// 2. Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, email, password_hash, is_demo, created_at FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    delete user.password_hash;
    res.json({ token: signToken(user), user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// 3. 1-Click Demo Login (for friends, family, and recruiters)
router.post('/demo', async (req, res) => {
  try {
    let result = await pool.query(
      'SELECT id, email, is_demo, created_at FROM users WHERE email = $1',
      ['demo@linkner.dev']
    );

    if (result.rows.length === 0) {
      const dummyHash = await bcrypt.hash('demo-account-password', 10);
      result = await pool.query(
        `INSERT INTO users (email, password_hash, is_demo)
         VALUES ('demo@linkner.dev', $1, TRUE)
         RETURNING id, email, is_demo, created_at`,
        [dummyHash]
      );
    }

    const user = result.rows[0];
    res.json({ token: signToken(user), user });
  } catch (err) {
    console.error('Demo login error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// 4. Get Current User Profile (for Dashboard Account Details)
router.get('/me', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, is_demo, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;