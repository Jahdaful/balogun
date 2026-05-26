const express = require('express');
const authMiddleware = require('../middleware/auth');
const { getAlertsByUser, markAlertRead } = require('../models/store');

const router = express.Router();

// GET /api/alerts
router.get('/', authMiddleware, (req, res, next) => {
  try {
    const unreadOnly = req.query.unread === 'true';
    const alerts = getAlertsByUser(req.user.id, unreadOnly);
    res.json({ alerts, count: alerts.length, unread: alerts.filter(a => !a.read).length });
  } catch (err) { next(err); }
});

// PATCH /api/alerts/:id/read
router.patch('/:id/read', authMiddleware, (req, res, next) => {
  try {
    const alert = markAlertRead(req.user.id, req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found', code: 'NOT_FOUND' });
    res.json({ success: true, alert });
  } catch (err) { next(err); }
});

// PATCH /api/alerts/read-all
router.patch('/read-all', authMiddleware, (req, res, next) => {
  try {
    const alerts = getAlertsByUser(req.user.id);
    alerts.forEach(a => { a.read = true; });
    res.json({ success: true, count: alerts.length });
  } catch (err) { next(err); }
});

module.exports = router;
