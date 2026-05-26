require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const threatRoutes = require('./routes/threats');
const alertRoutes = require('./routes/alerts');
const scanRoutes = require('./routes/scan');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/register', authRoutes);
app.use('/api/threats', threatRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/scan', scanRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'operational', service: 'BALOGUN API', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('[BALOGUN ERROR]', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    code: err.code || 'INTERNAL_ERROR'
  });
});

app.listen(PORT, () => {
  console.log(`[BALOGUN] API running on port ${PORT}`);
});

module.exports = app;
