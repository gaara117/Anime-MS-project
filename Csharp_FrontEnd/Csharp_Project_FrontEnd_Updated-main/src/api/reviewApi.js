import api from './axios';

// Backend route: ReviewController -> api/Review
// GET  /api/review              -> all reviews (returns HTTP 404 when table is empty!)
// GET  /api/review/{animeID}    -> reviews for one anime (also 404 when none exist)
// POST /api/review              -> body: { userID, animeID, rating, comment }
// PUT  /api/review/{reviewID}   -> body: full review object
// DELETE /api/review/{reviewID}
//
// NOTE: the backend intentionally returns 404 (not an empty array) when there are
// no rows yet. getReviewsByAnime() below treats a 404 as "no reviews" and resolves
// to an empty array instead of throwing, so the UI doesn't need special-case code.
export const getAllReviews = () =>
  api.get('/review').catch((err) => (err.response?.status === 404 ? { data: [] } : Promise.reject(err)));

export const getReviewsByAnime = (animeID) =>
  api.get(`/review/${animeID}`).catch((err) => (err.response?.status === 404 ? { data: [] } : Promise.reject(err)));

export const addReview = (review) => api.post('/review', review);
export const updateReview = (reviewID, review) => api.put(`/review/${reviewID}`, review);
export const deleteReview = (reviewID) => api.delete(`/review/${reviewID}`);
