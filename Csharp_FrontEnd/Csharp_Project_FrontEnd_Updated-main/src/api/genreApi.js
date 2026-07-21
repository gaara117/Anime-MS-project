import api from './axios';

// Backend route: GenrsController -> api/Genrs (ha isticmaalin "genre" ee keliya "genrs")
export const getAllGenres = () => api.get('/genrs');
export const createGenre = (data) => api.post('/genrs', data);
export const updateGenre = (data) => api.put('/genrs', data); // genreID ku jira body-ga
export const deleteGenre = (id) => api.delete(`/genrs/${id}`);
