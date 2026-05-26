const express = require('express');
const { v4: uuidv4 } = require('uuid');
const authMiddleware = require('../middleware/auth');
const { createThreat, getThreatsByUser, acknowledgeThreat, createAlert, getSecurityScore } = require('../models/store');
const { postToJahdaOS } = require('../services/jahdaOS');

const router = express.Router();

// POST /api/threats — agent posts new threat events
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { type, severity, title, detail, source, ip, process: proc, filePath, platform } = req.body;
    if (!type || !severity || !title) {
      return res.status(400).json({ error: 'type, severity, and title are required', code: 'VALIDATION_ERROR' });
    }
    const validSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    if (!validSeverities.includes(severity.toUpperCase())) {
      return res.status(400).json({ error: `severity must be one of: ${validSeverities.join(', ')}`, code: 'VALIDATION_ERROR' });
    }

    const threat = createThreat({
      id: uuidv4(),
      userId: req.user.id,
      type,
      severity: severity.toUpperCase(),
      title,
      detail: detail || '',
      source: source || 'agent',
      ip: ip || null,
      process: proc || null,
      filePath: filePath || null,
      platform: platform || 'unknown',
      timestamp: new Date().toISOString()
    });

    // Create alert for HIGH/CRITICAL
    if (['HIGH', 'CRITICAL'].includes(threat.severity)) {
      createAlert({
        id: uuidv4(),
        userId: req.user.id,
        threatId: threat.id,
        severity: threat.severity,
        title: `[${threat.severity}] ${threat.title}`,
        message: threat.detail,
        timestamp: threat.timestamp
      });
      // Notify Jahda OS async (fire-and-forget)
      postToJahdaOS(threat).catch(() => {});
    }

    res.status(201).json({ success: true, threat });
  } catch (err) { next(err); }
});

// GET /api/threats — list threats for authenticated user
router.get('/', authMiddleware, (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const offset = parseInt(req.query.offset) || 0;
    const threats = getThreatsByUser(req.user.id, limit, offset);
    const score = getSecurityScore(req.user.id);
    res.json({ threats, total: threats.length, score, limit, offset });
  } catch (err) { next(err); }
});

// GET /api/threats/score
router.get('/score', authMiddleware, (req, res) => {
  const score = getSecurityScore(req.user.id);
  res.json({ score, userId: req.user.id });
});

// PATCH /api/threats/:id/acknowledge
router.patch('/:id/acknowledge', authMiddleware, (req, res, next) => {
  try {
    const threat = acknowledgeThreat(req.user.id, req.params.id);
    if (!threat) return res.status(404).json({ error: 'Threat not found', code: 'NOT_FOUND' });
    res.json({ success: true, threat });
  } catch (err) { next(err); }
});

module.exports = router;
