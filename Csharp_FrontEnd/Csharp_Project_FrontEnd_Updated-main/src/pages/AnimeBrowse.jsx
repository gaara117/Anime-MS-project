import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAllAnime } from '../api/animeApi';
import { getAllGenres } from '../api/genreApi';
import { getAllStudios } from '../api/studioApi';
import { getAllAnimeGenre } from '../api/animeGenreApi';
import { buildAnimeCatalog } from '../utils/animeUtils';
import AnimePoster from '../components/AnimePoster';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

// Used only if the API at VITE_API_URL (https://localhost:7206/api by default) is
// unreachable — keeps the page fully demoable even with the backend offline.
// Titles are original/fictional on purpose so no real, copyrighted cover art or
// show names are needed here.
const MOCK_ANIME = [
  {
    animeID: -1,
    title: 'Nova Frontier',
    description: 'A crew of young pilots pushes past the edge of charted space to find a lost colony.',
    episodes: 24,
    releaseYear: 2023,
    rating: 8.6,
    studioName: 'Skyline Animation',
    genreNames: ['Action', 'Sci-Fi'],
  },
  {
    animeID: -2,
    title: 'Crimson Blade Saga',
    description: 'A wandering swordsman is drawn into a century-old feud between rival clans.',
    episodes: 48,
    releaseYear: 2021,
    rating: 9.0,
    studioName: 'Ironleaf Studio',
    genreNames: ['Action', 'Fantasy'],
  },
  {
    animeID: -3,
    title: 'Paper Moon Café',
    description: 'Two rival baristas discover an unexpected friendship over shared late-night shifts.',
    episodes: 12,
    releaseYear: 2024,
    rating: 8.2,
    studioName: 'Lantern Works',
    genreNames: ['Comedy', 'Romance'],
  },
  {
    animeID: -4,
    title: 'The Alchemist\u2019s Apprentice',
    description: 'A curious apprentice unravels a conspiracy hidden inside her master\u2019s old notebooks.',
    episodes: 26,
    releaseYear: 2022,
    rating: 8.8,
    studioName: 'Glassmere Animation',
    genreNames: ['Fantasy', 'Mystery'],
  },
  {
    animeID: -5,
    title: 'Static Horizon',
    description: 'In a city where memories can be traded, a detective chases a thief who steals them.',
    episodes: 22,
    releaseYear: 2020,
    rating: 8.4,
    studioName: 'Skyline Animation',
    genreNames: ['Thriller', 'Sci-Fi'],
  },
  {
    animeID: -6,
    title: 'Windrunner Academy',
    description: 'Freshmen at an elite racing academy compete for a spot on the national team.',
    episodes: 13,
    releaseYear: 2024,
    rating: 7.9,
    studioName: 'Ironleaf Studio',
    genreNames: ['Sports', 'Comedy'],
  },
];

export default function AnimeBrowse() {
  const [anime, setAnime] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [activeGenre, setActiveGenre] = useState('All');

  useEffect(() => {
    Promise.all([getAllAnime(), getAllGenres(), getAllStudios(), getAllAnimeGenre()])
      .then(([a, g, s, links]) => {
        const catalog = buildAnimeCatalog(a.data, g.data, s.data, links.data);
        if (catalog.length > 0) {
          setAnime(catalog);
          setGenres(g.data.map((genre) => genre.genreName));
        } else {
          // Backend reachable but empty — still show the mock catalog so the page
          // is never blank during a demo.
          setAnime(MOCK_ANIME);
          setGenres([...new Set(MOCK_ANIME.flatMap((m) => m.genreNames))]);
          setUsingMockData(true);
        }
      })
      .catch(() => {
        setAnime(MOCK_ANIME);
        setGenres([...new Set(MOCK_ANIME.flatMap((m) => m.genreNames))]);
        setUsingMockData(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return anime.filter((item) => {
      const matchesGenre = activeGenre === 'All' || item.genreNames?.includes(activeGenre);
      const matchesSearch =
        !query ||
        [item.title, item.description, item.studioName]
          .some((value) => String(value || '').toLowerCase().includes(query));
      return matchesGenre && matchesSearch;
    });
  }, [anime, search, activeGenre]);

  if (loading) return <Loader label="Loading anime directory..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Anime Directory</h1>
          <p className="page-header__subtitle">Browse, search, and filter every anime in the system.</p>
        </div>
      </div>

      {usingMockData && (
        <Alert
          type="error"
          message="Couldn't reach the backend, so sample demo data is being shown instead. Start the API and refresh to see live data."
        />
      )}

      <div className="panel panel--compact browse-toolbar">
        <label className="field field--search">
          <span className="field__label">Search</span>
          <input
            className="field__input"
            placeholder="Search by title, studio, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <div className="browse-toolbar__genres">
          <button
            type="button"
            className={`genre-pill ${activeGenre === 'All' ? 'genre-pill--active' : ''}`}
            onClick={() => setActiveGenre('All')}
          >
            All
          </button>
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              className={`genre-pill ${activeGenre === g ? 'genre-pill--active' : ''}`}
              onClick={() => setActiveGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="card-grid">
        {filtered.map((a) => (
          <Link to={`/dashboard/anime-browse/${a.animeID}`} className="anime-card anime-card--link" key={a.animeID}>
            <AnimePoster anime={a} size="md" />
            <div className="anime-card__body">
              <h3 className="anime-card__title">{a.title}</h3>
              <p className="anime-card__meta">
                {a.releaseYear} · {a.studioName || 'Unknown studio'}
              </p>
              <p className="anime-card__desc">{a.description}</p>
              <div className="anime-card__tags">
                {a.genreNames?.map((g) => (
                  <span className="tag" key={g}>{g}</span>
                ))}
              </div>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && <p className="empty-state">No anime matches your search.</p>}
      </div>
    </div>
  );
}
