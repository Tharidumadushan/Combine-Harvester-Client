// src/services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // Critical: Allows sending cookies (Refresh Token) to backend
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Access Token if it exists
api.interceptors.request.use((config) => {
  //store the Access Token in localStorage or memory
  const token = typeof window!== 'undefined'? localStorage.getItem('accessToken') : null;
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;