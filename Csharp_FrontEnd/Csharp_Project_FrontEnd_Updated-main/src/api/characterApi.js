import api from './axios';

// Backend route: CharacterController -> api/Character
// GET  /api/character                  -> dhammaan characters-ka (dhammaan anime-yada)
// GET  /api/character/{id}
// GET  /api/character/by-anime/{animeId} -> characters-ka hal anime
// POST/PUT/DELETE -> Admin oo kaliya
export const getAllCharacters = () => api.get('/character');
export const getCharacterById = (id) => api.get(`/character/${id}`);
export const getCharactersByAnime = (animeId) => api.get(`/character/by-anime/${animeId}`);
export const createCharacter = (data) => api.post('/character', data);
export const updateCharacter = (data) => api.put('/character', data);
export const deleteCharacter = (id) => api.delete(`/character/${id}`);
