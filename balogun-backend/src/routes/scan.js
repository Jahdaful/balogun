const express = require('express');
const authMiddleware = require('../middleware/auth');
const { scanUrl, scanIp, scanFileHash } = require('../services/virusTotal');

const router = express.Router();

// POST /api/scan/url
router.post('/url', authMiddleware, async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'url is required', code: 'VALIDATION_ERROR' });
    try { new URL(url); } catch {
      return res.status(400).json({ error: 'Invalid URL format', code: 'VALIDATION_ERROR' });
    }
    const result = await scanUrl(url);
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message, code: err.code });
    next(err);
  }
});

// POST /api/scan/ip
router.post('/ip', authMiddleware, async (req, res, next) => {
  try {
    const { ip } = req.body;
    if (!ip) return res.status(400).json({ error: 'ip is required', code: 'VALIDATION_ERROR' });
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$|^[0-9a-fA-F:]+$/;
    if (!ipRegex.test(ip)) return res.status(400).json({ error: 'Invalid IP address format', code: 'VALIDATION_ERROR' });
    const result = await scanIp(ip);
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message, code: err.code });
    next(err);
  }
});

// POST /api/scan/file — accepts SHA-256 hash for reputation lookup
router.post('/file', authMiddleware, async (req, res, next) => {
  try {
    const { hash } = req.body;
    if (!hash) return res.status(400).json({ error: 'hash (SHA-256) is required', code: 'VALIDATION_ERROR' });
    if (!/^[a-fA-F0-9]{64}$/.test(hash)) {
      return res.status(400).json({ error: 'Invalid SHA-256 hash format', code: 'VALIDATION_ERROR' });
    }
    const result = await scanFileHash(hash);
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message, code: err.code });
    next(err);
  }
});

module.exports = router;
