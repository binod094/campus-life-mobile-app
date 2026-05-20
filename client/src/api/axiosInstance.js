import axios from 'axios';
import store from '../store';
import { logout } from '../store/authSlice';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 10000,
});

// Attach JWT to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
