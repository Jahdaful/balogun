const jwt = require('jsonwebtoken');
const { getUserById } = require('../models/store');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header', code: 'UNAUTHORIZED' });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'balogun-dev-secret');
    const user = getUserById(payload.userId);
    if (!user) return res.status(401).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token', code: 'TOKEN_INVALID' });
  }
}

module.exports = authMiddleware;
