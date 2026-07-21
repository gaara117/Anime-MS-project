const STORAGE_KEY = 'anime_trailer_urls';

export function getTrailerUrlForAnime(anime) {
  if (!anime?.animeID) return null;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return stored[anime.animeID] || null;
  } catch {
    return null;
  }
}

export function setTrailerUrlForAnime(animeID, trailerUrl) {
  if (!animeID) return;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const next = { ...stored };
    if (trailerUrl) next[animeID] = trailerUrl;
    else delete next[animeID];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
}

/**
 * U beddel link-ga YouTube-ka (watch, short link, ama shorts) URL embed ah
 * si loogu daawado trailer-ka gudaha website-ka (iframe) — halkii la geeyn lahaa YouTube.
 * Haddii ay tahay link kale (oo aan YouTube ahayn), waxa la soo celiyaa null.
 */
export function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace('www.', '');
    let videoId = null;

    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1);
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v');
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1];
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1];
      }
    }

    if (!videoId) return null;
    videoId = videoId.split('&')[0].split('?')[0];
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
  } catch {
    return null;
  }
}
