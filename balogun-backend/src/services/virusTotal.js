const axios = require('axios');

const VT_BASE = 'https://www.virustotal.com/api/v3';

function getHeaders() {
  const key = process.env.VIRUSTOTAL_API_KEY;
  if (!key) throw { status: 503, message: 'VirusTotal API key not configured', code: 'VT_NOT_CONFIGURED' };
  return { 'x-apikey': key, 'Accept': 'application/json' };
}

function normalizeStats(stats) {
  const malicious = stats?.malicious || 0;
  const suspicious = stats?.suspicious || 0;
  const total = Object.values(stats || {}).reduce((a, b) => a + b, 0);
  let threatLevel = 'clean';
  if (malicious > 5) threatLevel = 'malicious';
  else if (malicious > 0 || suspicious > 3) threatLevel = 'suspicious';
  else if (suspicious > 0) threatLevel = 'low-risk';
  return { malicious, suspicious, total, threatLevel };
}

async function scanUrl(url) {
  const headers = getHeaders();
  // Submit URL for analysis
  const submitRes = await axios.post(`${VT_BASE}/urls`, new URLSearchParams({ url }), {
    headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 10000
  });
  const analysisId = submitRes.data?.data?.id;
  if (!analysisId) throw { status: 502, message: 'Failed to submit URL to VirusTotal' };

  // Poll for results (up to 3 attempts)
  for (let i = 0; i < 3; i++) {
    await new Promise(r => setTimeout(r, 2000));
    const res = await axios.get(`${VT_BASE}/analyses/${analysisId}`, { headers, timeout: 10000 });
    const attr = res.data?.data?.attributes;
    if (attr?.status === 'completed') {
      return { url, analysisId, ...normalizeStats(attr.stats), engines: attr.results };
    }
  }
  return { url, analysisId, status: 'pending', message: 'Analysis still in progress — check back shortly' };
}

async function scanIp(ip) {
  const headers = getHeaders();
  const res = await axios.get(`${VT_BASE}/ip_addresses/${encodeURIComponent(ip)}`, { headers, timeout: 10000 });
  const attr = res.data?.data?.attributes;
  return {
    ip,
    country: attr?.country || 'Unknown',
    asOwner: attr?.as_owner || 'Unknown',
    reputation: attr?.reputation || 0,
    ...normalizeStats(attr?.last_analysis_stats),
    engines: attr?.last_analysis_results
  };
}

async function scanFileHash(hash) {
  const headers = getHeaders();
  const res = await axios.get(`${VT_BASE}/files/${hash}`, { headers, timeout: 10000 });
  const attr = res.data?.data?.attributes;
  return {
    hash,
    name: attr?.meaningful_name || attr?.names?.[0] || 'Unknown',
    type: attr?.type_description || 'Unknown',
    size: attr?.size || 0,
    ...normalizeStats(attr?.last_analysis_stats),
    engines: attr?.last_analysis_results
  };
}

module.exports = { scanUrl, scanIp, scanFileHash };
