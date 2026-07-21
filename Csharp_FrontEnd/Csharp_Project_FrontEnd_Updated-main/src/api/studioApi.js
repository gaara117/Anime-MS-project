import api from './axios';

export const getAllStudios = () => api.get('/studio');
export const createStudio = (data) => api.post('/studio', data);
export const updateStudio = (data) => api.put('/studio', data); // studioID ku jira body-ga
export const deleteStudio = (id) => api.delete(`/studio/${id}`);
