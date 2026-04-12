import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  baseURL: '/api', // Proxied by Vite to localhost:5000
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
