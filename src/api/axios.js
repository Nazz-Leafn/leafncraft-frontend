import axios from 'axios';

// Saat development: baseURL = ${import.meta.env.VITE_API_URL.replace('/api', '')}/api (dari .env.local atau default)
// Saat production (Railway/Vercel): baseURL = URL backend Railway dari .env.production
// Cara set: buat file .env.local (dev) atau .env.production (build) dengan isi:
//   VITE_API_URL=https://nama-backend-kamu.up.railway.app/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('leafncraft_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('leafncraft_token');
      localStorage.removeItem('leafncraft_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
