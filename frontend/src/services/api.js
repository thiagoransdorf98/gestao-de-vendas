import axios from 'axios';
import { limparSessao, obterToken } from './session.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor de requisição: adiciona o JWT nas chamadas protegidas.
api.interceptors.request.use((config) => {
  const token = obterToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Interceptor de resposta: um 401 fora do login significa sessão inválida/expirada.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const erroDoLogin = url.includes('/auth/login');

    if (status === 401 && !erroDoLogin) {
      limparSessao();

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    // 403 não remove a sessão: o usuário está autenticado, mas não tem permissão.
    return Promise.reject(error);
  }
);

export default api;
