import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { CONFIG } from '../constants/config';

export const api = axios.create({
  baseURL: `${CONFIG.API_URL}/api`,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-inject token
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('sv_user');
  if (token) {
    const user = JSON.parse(token);
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  }
  return config;
});

// Handle error global
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('sv_user');
    }
    return Promise.reject(error);
  }
);