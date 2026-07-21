import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllAnime } from '../../api/animeApi';
import { getAllGenres } from '../../api/genreApi';
import { getAllStudios } from '../../api/studioApi';
import { getAllAnimeGenre } from '../../api/animeGenreApi';
import { getFavoritesByUser, removeFavorite } from '../../api/favoriteApi';
import { getAllCharacters } from '../../api/characterApi';
import { getCharacterFavoritesByUser, removeCharacterFavorite } from '../../api/characterFavoriteApi';
import { buildAnimeCatalog } from '../../utils/animeUtils';
import { buildCharacterCatalog } from '../../utils/characterUtils';
import { useAuth } from '../../context/AuthContext';
import AnimePoster from '../../components/AnimePoster';
import CharacterCard from '../../components/CharacterCard';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';

// Boggan waa "Favorites"-ka user-ka caadiga ah — waxa uu isku keenayaa
// labadaba: anime-yada uu favorite saartay iyo characters-ka uu favorite
// saartay, si isku mid ah oo isku dashboard ah (fiiri App.jsx: /dashboard/my-favorites).
export default function MyFavorites() {
  const { user } = useAuth();

  const [tab, setTab] = useState('anime'); // 'anime' | 'characters'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [favoriteAnime, setFavoriteAnime] = useState([]);
  const [favoriteCharacters, setFavoriteCharacters] = useState([]);

  const loadAll = () => {
    if (!user) return;
    setLoading(true);
    Promise.all([
      getFavoritesByUser(user.userID),
      getAllAnime(),
      getAllGenres(),
      getAllStudios(),
      getAllAnimeGenre(),
      getCharacterFavoritesByUser(user.userID),
      getAllCharacters(),
    ])
      .then(([favRes, a, g, s, links, charFavRes, charRes]) => {
        const animeCatalog = buildAnimeCatalog(a.data, g.data, s.data, links.data);
        const animeItems = favRes.data
          .map((f) => ({ ...animeCatalog.find((c) => c.animeID === f.animeID), favoriteID: f.favoriteID }))
          .filter((item) => item.animeID);
        setFavoriteAnime(animeItems);

        const characterCatalog = buildCharacterCatalog(charRes.data, a.data);
        const charItems = charFavRes.data
          .map((f) => ({ ...characterCatalog.find((c) => c.characterID === f.characterID), characterFavoriteID: f.characterFavoriteID }))
          .filter((item) => item.characterID);
        setFavoriteCharacters(charItems);
      })
      .catch(() => setError('Could not load your favorites. Please make sure the backend is running.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadAll, [user]);

  const handleRemoveAnime = async (favoriteID) => {
    try {
      await removeFavorite(favoriteID);
      loadAll();
    } catch {
      setError('Could not remove this anime from your favorites.');
    }
  };

  const handleRemoveCharacter = async (characterFavoriteID) => {
    try {
      await removeCharacterFavorite(characterFavoriteID);
      loadAll();
    } catch {
      setError('Could not remove this character from your favorites.');
    }
  };

  if (loading) return <Loader label="Loading your favorites..." />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">My Favorites</h1>
        <p className="text-sm text-muted">Everything you've saved — anime and characters, all in one place.</p>
      </div>

      <Alert message={error} />

      <div className="flex gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => setTab('anime')}
          className={`px-4 py-2 text-sm font-medium transition ${
            tab === 'anime'
              ? 'border-b-2 border-accent text-accent'
              : 'text-muted hover:text-ink'
          }`}
        >
          Anime ({favoriteAnime.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('characters')}
          className={`px-4 py-2 text-sm font-medium transition ${
            tab === 'characters'
              ? 'border-b-2 border-accent text-accent'
              : 'text-muted hover:text-ink'
          }`}
        >
          Characters ({favoriteCharacters.length})
        </button>
      </div>

      {tab === 'anime' && (
        favoriteAnime.length === 0 ? (
          <p className="rounded-md border border-border bg-surface-alt p-6 text-center text-sm text-muted">
            You haven't saved any anime yet.{' '}
            <Link to="/dashboard/anime-browse" className="text-accent hover:underline">Browse the directory</Link> to add some!
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {favoriteAnime.map((a) => (
              <div key={a.favoriteID} className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition hover:shadow-lg hover:-translate-y-0.5">
                <Link to={`/dashboard/anime-browse/${a.animeID}`}>
                  <AnimePoster anime={a} size="md" />
                </Link>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <h3 className="font-display text-sm font-semibold text-ink">{a.title}</h3>
                  <p className="text-xs text-muted">{a.studioName || 'Unknown studio'}</p>
                  <button
                    type="button"
                    onClick={() => handleRemoveAnime(a.favoriteID)}
                    className="mt-2 self-start rounded-md border border-danger px-2 py-1 text-xs font-medium text-danger transition hover:bg-danger hover:text-white"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'characters' && (
        favoriteCharacters.length === 0 ? (
          <p className="rounded-md border border-border bg-surface-alt p-6 text-center text-sm text-muted">
            You haven't saved any characters yet.{' '}
            <Link to="/dashboard/characters" className="text-accent hover:underline">Browse characters</Link> to add some!
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {favoriteCharacters.map((c) => (
              <CharacterCard
                key={c.characterFavoriteID}
                character={c}
                isFavorite
                onToggleFavorite={() => handleRemoveCharacter(c.characterFavoriteID)}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
