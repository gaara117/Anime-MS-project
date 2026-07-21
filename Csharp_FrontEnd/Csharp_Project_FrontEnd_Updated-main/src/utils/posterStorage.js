const STORAGE_KEY = 'anime_poster_urls';

export function getPosterUrlForAnime(anime) {
  if (!anime?.animeID) return null;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return stored[anime.animeID] || null;
  } catch {
    return null;
  }
}

export function setPosterUrlForAnime(animeID, posterUrl) {
  if (!animeID) return;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const next = { ...stored };
    if (posterUrl) next[animeID] = posterUrl;
    else delete next[animeID];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
}
