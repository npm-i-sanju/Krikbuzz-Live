import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

// Login ke baad token sessionStorage mein rehta hai (authSlice use likhega)
const readToken = () => {
  try {
    return sessionStorage.getItem('kb-token');
  } catch {
    return null; // storage band ho to bhi app chalegi, bas login yaad nahi rahega
  }
};

api.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token expire ya galat ho (401) to app ko batao, taaki wo logout karwa sake
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const hadToken = Boolean(error.config?.headers?.Authorization);
    if (status === 401 && hadToken && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

// Har galti ka seedha, insaan ke padhne layak message
export const errorText = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to answer. Try again.';
  if (error.request) return 'Cannot reach the server. Check your connection.';
  return 'Something went wrong. Try again.';
};

export default api;