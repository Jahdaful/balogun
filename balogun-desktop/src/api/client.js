import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000
});

client.interceptors.request.use(config => {
  const token = localStorage.getItem('balogun_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('balogun_token');
      localStorage.removeItem('balogun_user');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || { error: 'Network error', code: 'NETWORK_ERROR' });
  }
);

export const auth = {
  register: (email, password) => client.post('/register/register', { email, password }),
  login: (email, password) => client.post('/auth/login', { email, password }),
  logout: () => client.post('/auth/logout')
};

export const threats = {
  list: (params = {}) => client.get('/threats', { params }),
  score: () => client.get('/threats/score'),
  acknowledge: (id) => client.patch(`/threats/${id}/acknowledge`)
};

export const alerts = {
  list: (unreadOnly = false) => client.get('/alerts', { params: { unread: unreadOnly } }),
  markRead: (id) => client.patch(`/alerts/${id}/read`),
  markAllRead: () => client.patch('/alerts/read-all')
};

export const scan = {
  url: (url) => client.post('/scan/url', { url }),
  ip: (ip) => client.post('/scan/ip', { ip }),
  file: (hash) => client.post('/scan/file', { hash })
};

export default client;
