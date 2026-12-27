import api from './client.js';

export const login = async (credentials) =>
  (await api.post('/auth/login', credentials)).data;

export const signup = async (details) =>
  (await api.post('/auth/signup', details)).data;

export const logout = async () => (await api.post('/auth/logout')).data;