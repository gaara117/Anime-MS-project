// Isla fikradda animeUtils.buildAnimeCatalog: backend-ku GET /api/character
// wuxuu soo celiyaa saf caadi ah (Name, AnimeID, wgw) iyada oo aan lagu darin
// magaca anime-ga. Halkan waxaan ku daraynaa animeTitle + poster theme si
// Character.jsx iyo MyFavorites.jsx u yeeshaan xog dhamaystiran.
export function buildCharacterCatalog(characters = [], animeList = []) {
  const animeMap = new Map(animeList.map((a) => [a.animeID, a]));

  return characters.map((c) => {
    const anime = animeMap.get(c.animeID);
    return {
      ...c,
      animeTitle: anime?.title || 'Unknown anime',
      animeRating: anime?.rating ?? null,
    };
  });
}
