import api from './axios';

// Backend route: AnimeGenreController -> api/AnimeGenre
// Response-ka GetAll wuxuu soo celiyaa liis {animeID, genreID, anime:{...,studio:{...}}, genre:{...}}
export const getAllAnimeGenre = () => api.get('/animegenre');
export const insertAnimeGenre = (animeID, genreID) => api.post('/animegenre', { animeID, genreID });

// FIIRO GAAR AH: backend-ka DeleteAnimeGener SQL-kiisu wuxuu tirtiraa DHAMMAAN safafka
// (rows) ee AnimeGenres ee la xiriira animeID-gan — "genreId" query param-ka lama isticmaalo
// gudaha SQL-ka xitaa in kasta oo la qaato. Sidaa darteed hal wicid ayaa u filan
// inaad ku tirtirto dhammaan xidhiidhada genre ee anime-gan.
export const deleteAnimeGenreByAnimeId = (animeId, genreId) =>
  api.delete(`/animegenre?animeId=${animeId}&genreId=${genreId}`);
