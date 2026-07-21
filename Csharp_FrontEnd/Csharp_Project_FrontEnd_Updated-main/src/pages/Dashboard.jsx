import { useEffect, useState } from 'react';
import { getAllAnime } from '../api/animeApi';
import { getAllGenres } from '../api/genreApi';
import { getAllStudios } from '../api/studioApi';
import { getAllUsers } from '../api/userApi';
import { getAllAnimeGenre } from '../api/animeGenreApi';
import { getAllFavorites } from '../api/favoriteApi';
import { buildAnimeCatalog } from '../utils/animeUtils';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import AnimePoster from '../components/AnimePoster';

function StatCard({ label, value, accent }) {
  return (
    <div className="stat-card">
      <div className={`stat-card__ring stat-card__ring--${accent}`}>
        <span>{value}</span>
      </div>
      <div>
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topAnime, setTopAnime] = useState([]);
  const [mostFavorited, setMostFavorited] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getAllAnime(), getAllGenres(), getAllStudios(), getAllUsers(), getAllAnimeGenre(), getAllFavorites()])
      .then(([anime, genres, studios, users, links, favorites]) => {
        setStats({
          anime: anime.data.length,
          genres: genres.data.length,
          studios: studios.data.length,
          users: users.data.length,
        });

        const catalog = buildAnimeCatalog(anime.data, genres.data, studios.data, links.data);
        const sorted = [...catalog]
          .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
          .slice(0, 6);
        setTopAnime(sorted);

        // Count how many times each anime has been favorited, then rank the catalog by it.
        const favoriteCounts = new Map();
        favorites.data.forEach((f) => {
          favoriteCounts.set(f.animeID, (favoriteCounts.get(f.animeID) || 0) + 1);
        });
        const mostLoved = catalog
          .map((a) => ({ ...a, favoriteCount: favoriteCounts.get(a.animeID) || 0 }))
          .filter((a) => a.favoriteCount > 0)
          .sort((a, b) => b.favoriteCount - a.favoriteCount)
          .slice(0, 6);
        setMostFavorited(mostLoved);
      })
      .catch(() => setError('Please make sure the backend is running at https://localhost:7206.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Preparing dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Dashboard</h1>
          <p className="page-header__subtitle">A quick overview of the system.</p>
        </div>
      </div>

      <Alert message={error} />

      {/* Hero banner — original SVG illustration, not a real anime artwork image */}
      <div className="hero-banner">
        <div className="hero-banner__text">
          <h2>Welcome to Anime Management System</h2>
          <p>Manage anime, genres, studios, and users in one place with a fast and streamlined experience.</p>
        </div>
        <svg className="hero-banner__art" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
          <circle cx="60" cy="60" r="36" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          <path d="M50 42 L82 60 L50 78 Z" fill="rgba(255,255,255,0.85)" />
        </svg>
      </div>

      {stats && (
        <div className="stat-grid">
          <StatCard label="Total Anime" value={stats.anime} accent="crimson" />
          <StatCard label="Total Genres" value={stats.genres} accent="teal" />
          <StatCard label="Total Studios" value={stats.studios} accent="amber" />
          <StatCard label="Total Users" value={stats.users} accent="indigo" />
        </div>
      )}

      <div className="panel">
        <h2 className="panel__title">Top Rated Anime</h2>
        {topAnime.length === 0 ? (
          <p className="empty-state">No anime has been added yet.</p>
        ) : (
          <div className="featured-grid">
            {topAnime.map((a) => (
              <div className="featured-card" key={a.animeID}>
                <AnimePoster anime={a} size="sm" />
                <div className="featured-card__body">
                  <p className="featured-card__title">{a.title}</p>
                  <p className="featured-card__meta">{a.studioName || 'Studio not specified'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel">
        <h2 className="panel__title">Most Favorited Anime</h2>
        {mostFavorited.length === 0 ? (
          <p className="empty-state">No anime has been favorited yet.</p>
        ) : (
          <div className="featured-grid">
            {mostFavorited.map((a) => (
              <div className="featured-card" key={a.animeID}>
                <AnimePoster anime={a} size="sm" />
                <div className="featured-card__body">
                  <p className="featured-card__title">{a.title}</p>
                  <p className="featured-card__meta">
                    ♥ {a.favoriteCount} {a.favoriteCount === 1 ? 'favorite' : 'favorites'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel">
        <h2 className="panel__title">Quick Actions</h2>
        <div className="quick-actions">
          <a className="btn btn--primary" href="/dashboard/anime">+ New Anime</a>
          <a className="btn btn--secondary" href="/dashboard/genres">+ New Genre</a>
          <a className="btn btn--secondary" href="/dashboard/studios">+ New Studio</a>
          <a className="btn btn--secondary" href="/dashboard/users">+ New User</a>
        </div>
      </div>
    </div>
  );
}
