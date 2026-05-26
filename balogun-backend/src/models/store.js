// In-memory store — swap for a real DB (Postgres/Mongo) in production
const users = new Map();
const threats = new Map();
const alerts = new Map();

function createUser({ id, email, passwordHash, createdAt }) {
  users.set(id, { id, email, passwordHash, createdAt });
}

function getUserByEmail(email) {
  for (const user of users.values()) {
    if (user.email.toLowerCase() === email.toLowerCase()) return user;
  }
  return null;
}

function getUserById(id) {
  return users.get(id) || null;
}

function createThreat({ userId, id, type, severity, title, detail, source, ip, process: proc, filePath, timestamp, platform }) {
  const threat = { id, userId, type, severity, title, detail, source, ip, process: proc, filePath, timestamp, platform, acknowledged: false };
  if (!threats.has(userId)) threats.set(userId, []);
  threats.get(userId).unshift(threat);
  // Keep last 1000 per user
  if (threats.get(userId).length > 1000) threats.get(userId).pop();
  return threat;
}

function getThreatsByUser(userId, limit = 50, offset = 0) {
  const userThreats = threats.get(userId) || [];
  return userThreats.slice(offset, offset + limit);
}

function acknowledgeThreat(userId, threatId) {
  const userThreats = threats.get(userId) || [];
  const threat = userThreats.find(t => t.id === threatId);
  if (threat) threat.acknowledged = true;
  return threat;
}

function createAlert({ userId, id, threatId, severity, title, message, timestamp }) {
  const alert = { id, userId, threatId, severity, title, message, timestamp, read: false };
  if (!alerts.has(userId)) alerts.set(userId, []);
  alerts.get(userId).unshift(alert);
  if (alerts.get(userId).length > 500) alerts.get(userId).pop();
  return alert;
}

function getAlertsByUser(userId, unreadOnly = false) {
  const userAlerts = alerts.get(userId) || [];
  return unreadOnly ? userAlerts.filter(a => !a.read) : userAlerts;
}

function markAlertRead(userId, alertId) {
  const userAlerts = alerts.get(userId) || [];
  const alert = userAlerts.find(a => a.id === alertId);
  if (alert) alert.read = true;
  return alert;
}

function getSecurityScore(userId) {
  const userThreats = threats.get(userId) || [];
  const recent = userThreats.filter(t => {
    const age = Date.now() - new Date(t.timestamp).getTime();
    return age < 24 * 60 * 60 * 1000;
  });
  let score = 100;
  for (const t of recent) {
    if (t.severity === 'CRITICAL') score -= 25;
    else if (t.severity === 'HIGH') score -= 15;
    else if (t.severity === 'MEDIUM') score -= 5;
    else if (t.severity === 'LOW') score -= 2;
  }
  return Math.max(0, score);
}

module.exports = {
  createUser, getUserByEmail, getUserById,
  createThreat, getThreatsByUser, acknowledgeThreat,
  createAlert, getAlertsByUser, markAlertRead,
  getSecurityScore
};
