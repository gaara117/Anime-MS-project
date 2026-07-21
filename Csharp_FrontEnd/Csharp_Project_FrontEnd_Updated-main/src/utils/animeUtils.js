import { getPosterUrlForAnime } from './posterStorage';
import { getTrailerUrlForAnime } from './trailerStorage';

// Backend-ka GET /api/anime wuxuu soo celiyaa saf caadi ah (title, studioID, wgw)
// iyada oo aan lagu darin studio name-ka ama genre-yada. Halkan waxaan ku dhisaynaa
// (client-side) muuqaalka la isku daray, adigoo isticmaalaya:
//   - GET /api/studio        -> si loo helo StudioName ee StudioID
//   - GET /api/genrs         -> si loo helo GenreName ee GenreID
//   - GET /api/animegenre    -> xidhiidhka Anime <-> Genre (many-to-many)
export function buildAnimeCatalog(animeList = [], genreList = [], studioList = [], links = []) {
  const studioMap = new Map(studioList.map((s) => [s.studioID, s]));
  const genreMap = new Map(genreList.map((g) => [g.genreID, g]));

  const genreIdsByAnime = new Map();
  links.forEach((l) => {
    if (!genreIdsByAnime.has(l.animeID)) genreIdsByAnime.set(l.animeID, []);
    genreIdsByAnime.get(l.animeID).push(l.genreID);
  });

  return animeList.map((a) => {
    const genreIDs = genreIdsByAnime.get(a.animeID) || [];
    return {
      ...a,
      studioName: a.studioID ? studioMap.get(a.studioID)?.studioName : null,
      genreIDs,
      genreNames: genreIDs.map((id) => genreMap.get(id)?.genreName).filter(Boolean),
      posterUrl: getPosterUrlForAnime(a) || a.posterUrl || null,
      trailerUrl: getTrailerUrlForAnime(a) || a.trailerUrl || null,
    };
  });
}
