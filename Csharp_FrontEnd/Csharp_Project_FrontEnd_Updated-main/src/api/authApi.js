import api from './axios';

// POST /api/auth/login -> { token, userID, username, email, role }
export const loginRequest = (email, password) => api.post('/auth/login', { email, password });
