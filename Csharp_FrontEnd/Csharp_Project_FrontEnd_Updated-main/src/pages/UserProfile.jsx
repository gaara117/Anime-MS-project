import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { updateUser } from '../api/userApi';
import { getAllAnime } from '../api/animeApi';
import { getAllGenres } from '../api/genreApi';
import { getAllStudios } from '../api/studioApi';
import { getAllAnimeGenre } from '../api/animeGenreApi';
import { getFavoritesByUser, removeFavorite } from '../api/favoriteApi';
import { buildAnimeCatalog } from '../utils/animeUtils';
import { useAuth } from '../context/AuthContext';
import AnimePoster from '../components/AnimePoster';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function UserProfile() {
  const { user, isAdmin } = useAuth();

  const [form, setForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);

  const loadFavorites = () => {
    if (!user) return;
    setFavoritesLoading(true);
    Promise.all([getFavoritesByUser(user.userID), getAllAnime(), getAllGenres(), getAllStudios(), getAllAnimeGenre()])
      .then(([favRes, a, g, s, links]) => {
        const catalog = buildAnimeCatalog(a.data, g.data, s.data, links.data);
        const favAnime = favRes.data
          .map((f) => ({ ...catalog.find((c) => c.animeID === f.animeID), favoriteID: f.favoriteID }))
          .filter((item) => item.animeID);
        setFavorites(favAnime);
      })
      .catch(() => setFavorites([]))
      .finally(() => setFavoritesLoading(false));
  };

  useEffect(loadFavorites, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveMessage('');
    setSaveError('');

    // Admin-ka xogtiisa lama badali karo.
    if (isAdmin) {
      setSaveError('The admin account cannot be edited.');
      return;
    }

    if (form.newPassword && !form.currentPassword) {
      setSaveError('Please enter your current password to set a new one.');
      return;
    }
    if (form.newPassword && form.newPassword.length < 5) {
      setSaveError('New password must be at least 5 characters long.');
      return;
    }

    setSaving(true);
    try {
      // MUHIIM: Backend-ku (UpdateUserDto) ayaa isla markaas hubinaya
      // CurrentPassword-ka (BCrypt.Verify) ka hor inta uusan password-ka
      // cusub kaydin — halkan qoraal cad ayaan u dirnaa, backend-ku ha
      // hash-geliyo.
      const payload = {
        userID: user.userID,
        username: form.username,
        email: form.email,
        passwordHash: form.newPassword || null,
        currentPassword: form.newPassword ? form.currentPassword : null,
      };
      await updateUser(payload);
      setSaveMessage('Profile updated successfully.');
      setForm({ ...form, currentPassword: '', newPassword: '' });
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Could not update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFavorite = async (favoriteID) => {
    try {
      await removeFavorite(favoriteID);
      loadFavorites();
    } catch {
      // silently ignore — list will just stay as-is
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">My Profile</h1>
          <p className="page-header__subtitle">View your account details and manage your watchlist.</p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="panel profile-card">
          <div className="profile-card__avatar">
            {(user?.username || 'U').slice(0, 2).toUpperCase()}
          </div>
          <h2>{user?.username}</h2>
          <p className="profile-card__email">{user?.email}</p>
          <span className={`badge badge--${user?.role === 'Admin' ? 'admin' : 'user'}`}>{user?.role}</span>
        </div>

        <div className="panel">
          <h2 className="panel__title">Account Settings</h2>
          {isAdmin ? (
            <p className="empty-state">
              This is the fixed Admin account. Its details cannot be changed.
            </p>
          ) : (
            <>
              <Alert type="success" message={saveMessage} />
              <Alert message={saveError} />
              <form className="form-grid" onSubmit={handleSaveProfile}>
                <label className="field field--span2">
                  <span className="field__label">Username</span>
                  <input
                    className="field__input"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                  />
                </label>
                <label className="field field--span2">
                  <span className="field__label">Email</span>
                  <input
                    type="email"
                    className="field__input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </label>
                <label className="field field--span2">
                  <span className="field__label">Current Password</span>
                  <input
                    type="password"
                    className="field__input"
                    value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                    placeholder="Enter Your Current Password"
                  />
                </label>
                <label className="field field--span2">
                  <span className="field__label">New Password</span>
                  <input
                    type="password"
                    className="field__input"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    placeholder="Enter New Password"
                  />
                </label>
                <div className="field field--span2">
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {!isAdmin && (
      <div className="panel">
        <div className="flex items-center justify-between gap-2">
          <h2 className="panel__title">My Watchlist</h2>
          <Link to="/dashboard/my-favorites" className="text-sm text-accent hover:underline">
            View all favorites (anime + characters) →
          </Link>
        </div>
        {favoritesLoading ? (
          <Loader label="Loading your watchlist..." />
        ) : favorites.length === 0 ? (
          <p className="empty-state">
            You haven't saved any anime yet. <Link to="/dashboard/anime-browse">Browse the directory</Link> to add some!
          </p>
        ) : (
          <div className="card-grid">
            {favorites.map((a) => (
              <div className="anime-card" key={a.favoriteID}>
                <Link to={`/dashboard/anime-browse/${a.animeID}`}>
                  <AnimePoster anime={a} size="md" />
                </Link>
                <div className="anime-card__body">
                  <h3 className="anime-card__title">{a.title}</h3>
                  <p className="anime-card__meta">{a.studioName || 'Unknown studio'}</p>
                  <button className="btn btn--sm btn--danger-ghost" onClick={() => handleRemoveFavorite(a.favoriteID)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      )}
    </div>
  );
}
