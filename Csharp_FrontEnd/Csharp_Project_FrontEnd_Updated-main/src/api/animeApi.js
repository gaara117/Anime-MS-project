import api from './axios';

// Backend route: [Route("api/[controller]")] -> AnimeController -> api/Anime
// NOTE: Backend-kan ma lihin GetById endpoint (kaliya GetAll), sidaa darteed
// "get by id" waxaa naga soo baxa liiska GetAll ee horeyba loo soo geliyay (client-side filter).
export const getAllAnime = () => api.get('/anime');
export const createAnime = (data) => api.post('/anime', data);
export const updateAnime = (data) => api.put('/anime', data); // animeID ku jira body-ga
export const deleteAnime = (id) => api.delete(`/anime/${id}`);
