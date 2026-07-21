import api from './axios';

// Backend route: FavoriteController -> api/Favorite
// GET  /api/favorite            -> all favorites (admin/debug use)
// GET  /api/favorite/{userID}   -> favorites belonging to one user
// POST /api/favorite            -> body: { userID, animeID }
// PUT  /api/favorite/{favoriteID} -> body: { userID, animeID }
// DELETE /api/favorite/{favoriteID}
export const getAllFavorites = () => api.get('/favorite');
export const getFavoritesByUser = (userID) => api.get(`/favorite/${userID}`);
export const addFavorite = (userID, animeID) => api.post('/favorite', { userID, animeID });
export const updateFavorite = (favoriteID, userID, animeID) =>
  api.put(`/favorite/${favoriteID}`, { userID, animeID });
export const removeFavorite = (favoriteID) => api.delete(`/favorite/${favoriteID}`);
