import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

let baseURL = '';

export async function initClient() {
  const url = await SecureStore.getItemAsync('balogun_api_url');
  baseURL = url || '';
}

function createClient() {
  const instance = axios.create({ baseURL, timeout: 15000 });
  instance.interceptors.request.use(async config => {
    const token = await SecureStore.getItemAsync('balogun_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  instance.interceptors.response.use(
    res => res.data,
    err => Promise.reject(err.response?.data || { error: 'Network error', code: 'NETWORK_ERROR' })
  );
  return instance;
}

let _client = null;
export function getClient() {
  if (!_client) _client = createClient();
  return _client;
}

export function resetClient(newBaseURL) {
  baseURL = newBaseURL;
  _client = createClient();
}

export const authAPI = {
  login: (email, password) => getClient().post('/api/auth/login', { email, password }),
  register: (email, password) => getClient().post('/api/register/register', { email, password }),
  logout: () => getClient().post('/api/auth/logout')
};

export const threatsAPI = {
  list: (params = {}) => getClient().get('/api/threats', { params }),
  score: () => getClient().get('/api/threats/score'),
  acknowledge: (id) => getClient().patch(`/api/threats/${id}/acknowledge`)
};

export const alertsAPI = {
  list: (unreadOnly = false) => getClient().get('/api/alerts', { params: { unread: unreadOnly } }),
  markRead: (id) => getClient().patch(`/api/alerts/${id}/read`),
  markAllRead: () => getClient().patch('/api/alerts/read-all')
};

export const scanAPI = {
  url: (url) => getClient().post('/api/scan/url', { url }),
  ip: (ip) => getClient().post('/api/scan/ip', { ip }),
  file: (hash) => getClient().post('/api/scan/file', { hash })
};
