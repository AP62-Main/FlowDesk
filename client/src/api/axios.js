import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('flowdesk_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: flatten API envelope + handle 401
api.interceptors.response.use(
  (response) => {
    if (response.data?.success && response.data?.data != null) {
      const { data, meta, ...rest } = response.data;
      response.data = {
        ...rest,
        ...data,
        ...(meta && { meta, pagination: meta }),
      };
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('flowdesk_token');
      localStorage.removeItem('flowdesk_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
