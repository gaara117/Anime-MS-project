import api from './axios';

// Backend route: CharacterFavoriteController -> api/CharacterFavorite
// GET  /api/characterfavorite            -> dhammaan (admin/debug)
// GET  /api/characterfavorite/{userID}   -> favorites-ka character-ka user gaar ah
// POST /api/characterfavorite            -> body: { userID, characterID }
// DELETE /api/characterfavorite/{characterFavoriteID}
export const getAllCharacterFavorites = () => api.get('/characterfavorite');
export const getCharacterFavoritesByUser = (userID) => api.get(`/characterfavorite/${userID}`);
export const addCharacterFavorite = (userID, characterID) =>
  api.post('/characterfavorite', { userID, characterID });
export const removeCharacterFavorite = (characterFavoriteID) =>
  api.delete(`/characterfavorite/${characterFavoriteID}`);
