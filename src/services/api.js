import axios from 'axios';

const API_BASE_URL = 'https://csir-backend-4riu.onrender.com/';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token and log
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('csir_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`🌐 API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — log responses
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.url}`, response.status);
    return response;
  },
  (error) => {
    console.error(`❌ API Error: ${error.config?.url}`, error.response?.status);
    if (error.response?.status === 401) {
      localStorage.removeItem('csir_token');
      localStorage.removeItem('csir_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Response interceptor — auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('csir_token');
      localStorage.removeItem('csir_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;