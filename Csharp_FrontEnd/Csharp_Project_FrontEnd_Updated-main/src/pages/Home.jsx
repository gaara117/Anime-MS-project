import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllAnime } from '../api/animeApi';
import { getAllGenres } from '../api/genreApi';
import { getAllStudios } from '../api/studioApi';
import { getAllAnimeGenre } from '../api/animeGenreApi';
import { buildAnimeCatalog } from '../utils/animeUtils';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import AnimePoster from '../components/AnimePoster';

const mockAnime = [
  {
    animeID: 1,
    title: 'Hunter x Hunter',
    description: 'A young boy embarks on a journey to become a Hunter and find his father.',
    episodes: 148,
    releaseYear: 2011,
    rating: 9.2,
    studioName: 'Madhouse',
    genreNames: ['Action', 'Fantasy'],
    posterUrl: 'https://i.pinimg.com/736x/e4/2a/f3/e42af3ce6ba552782018e7462b0b7581.jpg',
  },
  {
    animeID: 2,
    title: 'Naruto',
    description: 'A young ninja dreams of becoming the strongest leader of his village.',
    episodes: 220,
    releaseYear: 2002,
    rating: 8.8,
    studioName: 'Studio Pierrot',
    genreNames: ['Action', 'Adventure'],
    posterUrl: 'https://i.pinimg.com/736x/65/09/e0/6509e0c94632b88db27704f91030f255.jpg',
  },
  {
    animeID: 3,
    title: 'Black Clover',
    description: 'A boy with no magic powers seeks to become the Wizard King.',
    episodes: 170,
    releaseYear: 2017,
    rating: 8.4,
    studioName: 'Studio Pierrot',
    genreNames: ['Fantasy', 'Adventure'],
    posterUrl: 'https://i.pinimg.com/1200x/87/fb/2d/87fb2d601cd1db1af55db178c0052310.jpg',
  },
  {
    animeID: 4,
    title: 'One Piece',
    description: 'A spirited pirate sets sail in search of the ultimate treasure.',
    episodes: 1100,
    releaseYear: 1999,
    rating: 9.1,
    studioName: 'Toei Animation',
    genreNames: ['Adventure', 'Comedy'],
    posterUrl: 'https://i.pinimg.com/736x/93/fc/c4/93fcc413612bc6dfdfefcb47b5c8aa9a.jpg',
  },
  {
    animeID: 5,
    title: 'Jujutsu Kaisen',
    description: 'A high school student becomes a sorcerer to fight curses and protect humanity.',
    episodes: 24,
    releaseYear: 2020,
    rating: 8.7,
    studioName: 'MAPPA',
    genreNames: ['Action', 'Fantasy'],
    posterUrl: 'https://i.pinimg.com/736x/b1/74/62/b174624608b3813a94f778eff37a9e3e.jpg',
  },
  {
    animeID: 6,
    title: 'Demon Slayer',
    description: 'A young swordsman joins the fight against powerful demons.',
    episodes: 44,
    releaseYear: 2019,
    rating: 9.0,
    studioName: 'Ufotable',
    genreNames: ['Action', 'Fantasy'],
    posterUrl: 'https://i.pinimg.com/736x/16/81/42/1681422ccbc1aad9f2d1fcadffdccdc7.jpg',
  },
];

const FALLBACK_GENRE_NAMES = ['Action', 'Romance', 'Comedy', 'Fantasy', 'Sci-Fi'];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [anime, setAnime] = useState(mockAnime);
  const [genreOptions, setGenreOptions] = useState(['All', ...FALLBACK_GENRE_NAMES]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeGenre, setActiveGenre] = useState('All');

  useEffect(() => {
    Promise.all([getAllAnime(), getAllGenres(), getAllStudios(), getAllAnimeGenre()])
      .then(([a, g, s, links]) => {
        const catalog = buildAnimeCatalog(a.data, g.data, s.data, links.data);
        // Build the genre pills from the real genre list returned by the backend
        // (GET /api/genrs) instead of a hard-coded list, so every genre that
        // actually exists in the database — Comedy or otherwise — shows up here
        // and matches the names used when filtering.
        const realGenreNames = (g.data || []).map((genre) => genre.genreName).filter(Boolean);
        if (realGenreNames.length > 0) {
          setGenreOptions(['All', ...realGenreNames]);
        }
        if (catalog.length > 0) {
          setAnime(catalog);
        } else {
          setAnime(mockAnime);
        }
      })
      .catch(() => {
        setAnime(mockAnime);
        setError('The anime list could not be loaded. Please make sure the backend is running at https://localhost:7206.');
      });
  }, []);

  const filteredAnime = useMemo(() => {
    const query = search.trim().toLowerCase();
    return anime.filter((item) => {
      const matchesGenre = activeGenre === 'All' || item.genreNames?.includes(activeGenre);
      const matchesSearch = !query || [item.title, item.description, item.studioName, item.animeID]
        .some((value) => String(value || '').toLowerCase().includes(query));
      return matchesGenre && matchesSearch;
    });
  }, [anime, activeGenre, search]);

  const trendingAnime = useMemo(() => 
    [...filteredAnime].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 4),
    [filteredAnime]
  );

  const recentAnime = useMemo(() => 
    [...filteredAnime].sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0)).slice(0, 4),
    [filteredAnime]
  );

  return (
    <div className="home-shell">
      <Alert message={error} />

      <section className="home-hero" style={{
        backgroundImage: `linear-gradient(120deg, rgba(3, 6, 17, 0.95) 0%, rgba(10, 13, 28, 0.4) 55%, rgba(20, 24, 45, 0.2) 100%), url('https://i.pinimg.com/736x/02/8b/76/028b767d41e4f086be71d4e0f21c8831.jpg')`,
      }}>
        <div className="home-hero__content">
          <p className="home-hero__eyebrow">Anime Management System</p>
          <h1>Discover Your Next Favorite Anime</h1>
          <p>Explore trending titles, discover new releases, and build your ultimate watchlist in one stunning place.</p>

          <div className="home-hero__search">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(`/dashboard/anime-browse${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`);
              }}
              placeholder="Search anime, studio, or description"
            />
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => navigate(`/dashboard/anime-browse${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`)}
            >
              Explore Now
            </button>
          </div>

          <div className="home-hero__stats">
            <div>
              <strong>{anime.length}</strong>
              <span>Anime Titles</span>
            </div>
            <div>
              <strong>4.9/5</strong>
              <span>Community Rating</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Fresh Picks</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Trending now</p>
            <h2>Popular Animes</h2>
          </div>
          <span className="section-heading__meta">Updated daily</span>
        </div>

        <div className="home-grid">
          {trendingAnime.map((animeItem) => (
            <article className="home-card" key={animeItem.animeID}>
              <AnimePoster anime={animeItem} size="md" />
              <div className="home-card__body">
                <div className="home-card__top">
                  <h3>{animeItem.title}</h3>
                  <span className="home-card__rating">★ {animeItem.rating ?? '8.5'}</span>
                </div>
                <p className="home-card__meta">{animeItem.studioName || 'Studio'} • {animeItem.releaseYear || '2024'}</p>
                <p className="home-card__desc">{animeItem.description}</p>
                <div className="home-card__tags">
                  {animeItem.genreNames?.slice(0, 2).map((genre) => (
                    <span className="tag" key={genre}>{genre}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Browse by genre</p>
            <h2>Find Your Style</h2>
          </div>
        </div>

        <div className="genre-row">
          {genreOptions.map((genre) => (
            <button
              key={genre}
              type="button"
              className={`genre-pill ${activeGenre === genre ? 'genre-pill--active' : ''}`}
              onClick={() => setActiveGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Fresh arrivals</p>
            <h2>Recently Added</h2>
          </div>
          <span className="section-heading__meta">New picks every week</span>
        </div>

        <div className="home-grid home-grid--compact">
          {recentAnime.map((animeItem) => (
            <article className="home-card" key={animeItem.animeID}>
              <AnimePoster anime={animeItem} size="md" />
              <div className="home-card__body">
                <div className="home-card__top">
                  <h3>{animeItem.title}</h3>
                  <span className="home-card__rating">★ {animeItem.rating ?? '8.5'}</span>
                </div>
                <p className="home-card__meta">{animeItem.studioName || 'Studio'} • {animeItem.releaseYear || '2024'}</p>
                <p className="home-card__desc">{animeItem.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <div>
          <p className="section-heading__eyebrow">Anime Management System</p>
          <h2>Here is the Best Website You can Find Animes You are looking for</h2>
          <p>Keep track of your favorite anime, organize your watchlist, and enjoy a personalized experience.</p>
        </div>
      </section>
    </div>
  );
}
