import axios from 'axios';

// Backend-kan (AnimeController, GenrsController, StudioController, UserController)
// waa kaliya HTTPS: https://localhost:7206 (launchSettings.json). Fadlan HUBI in
// backend-ku uu socdo (dotnet run) ka hor intaadan frontend-ka furin.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7206/api',
  headers: { 'Content-Type': 'application/json' },
});

export const TOKEN_KEY = 'ams_token';

// Endpoint kasta oo [Authorize] leh wuxuu u baahan yahay Authorization header —
// halkan waan si otomaatig ah ugu darnaa token-ka JWT ee login-ku soo celiyay.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
