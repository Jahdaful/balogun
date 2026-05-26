const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { createUser, getUserByEmail } = require('../models/store');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'balogun-dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// POST /api/register
router.post('/register', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required', code: 'VALIDATION_ERROR' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters', code: 'VALIDATION_ERROR' });
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return res.status(400).json({ error: 'Invalid email format', code: 'VALIDATION_ERROR' });
    if (getUserByEmail(email)) return res.status(409).json({ error: 'Email already registered', code: 'EMAIL_EXISTS' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = { id: uuidv4(), email: email.toLowerCase(), passwordHash, createdAt: new Date().toISOString() };
    createUser(user);
    const token = signToken(user.id);
    res.status(201).json({ token, user: { id: user.id, email: user.email, createdAt: user.createdAt } });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required', code: 'VALIDATION_ERROR' });
    const user = getUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
    const token = signToken(user.id);
    res.json({ token, user: { id: user.id, email: user.email, createdAt: user.createdAt } });
  } catch (err) { next(err); }
});

// POST /api/auth/logout (stateless JWT — client discards token)
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out' });
});

module.exports = router;
