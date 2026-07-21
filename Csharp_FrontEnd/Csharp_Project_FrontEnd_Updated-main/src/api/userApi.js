import api from './axios';

export const getAllUsers = () => api.get('/user');
export const createUser = (data) => api.post('/user', data);
export const updateUser = (data) => api.put('/user', data); // userID ku jira body-ga — user-ku isaga oo kaliya
export const deleteUser = (id) => api.delete(`/user/${id}`);

// Admin oo kaliya — joojinta/dib-u-fasaxa login-ka user-ka (xogtiisa lama tirtiro).
export const suspendUser = (id) => api.put(`/user/${id}/suspend`);
export const unsuspendUser = (id) => api.put(`/user/${id}/unsuspend`);
