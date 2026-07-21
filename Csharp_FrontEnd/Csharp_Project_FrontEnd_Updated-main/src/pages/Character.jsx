import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAllCharacters, createCharacter, updateCharacter, deleteCharacter } from '../api/characterApi';
import { getAllAnime } from '../api/animeApi';
import { getCharacterFavoritesByUser, addCharacterFavorite, removeCharacterFavorite } from '../api/characterFavoriteApi';
import { buildCharacterCatalog } from '../utils/characterUtils';
import { useAuth } from '../context/AuthContext';
import CharacterCard from '../components/CharacterCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import ConfirmModal from '../components/ConfirmModal';

const emptyForm = { characterID: null, name: '', description: '', role: '', imageUrl: '', animeID: '' };

// Admin: wuxuu ku dari karaa (Create), badali karaa (Update), tirtiri karaa
// (Delete) characters — MA saarto favorite. User: wuxuu arkaa oo kaliya, oo
// wuxuu favorite saari karaa (ma badali karo, ma tirtiro).
export default function Character() {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [favorites, setFavorites] = useState([]); // CharacterFavorite rows for the logged-in user
  const [busyID, setBusyID] = useState(null);

  const [search, setSearch] = useState('');
  const [animeFilter, setAnimeFilter] = useState(searchParams.get('anime') || 'all');
  const [animeOptions, setAnimeOptions] = useState([]);

  // Admin-only: create/edit form + delete confirmation
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCharacters = () => {
    setLoading(true);
    Promise.all([getAllCharacters(), getAllAnime()])
      .then(([charRes, animeRes]) => {
        const catalog = buildCharacterCatalog(charRes.data, animeRes.data);
        setCharacters(catalog);
        setAnimeOptions(animeRes.data.map((a) => ({ id: a.animeID, title: a.title })));
      })
      .catch(() => setError('Could not load characters. Please make sure the backend is running.'))
      .finally(() => setLoading(false));
  };

  const loadFavorites = () => {
    if (!user || isAdmin) return;
    getCharacterFavoritesByUser(user.userID)
      .then((res) => setFavorites(res.data))
      .catch(() => setFavorites([]));
  };

  useEffect(loadCharacters, []);
  useEffect(loadFavorites, [user]);

  const favoriteMap = useMemo(() => {
    const map = new Map();
    favorites.forEach((f) => map.set(f.characterID, f.characterFavoriteID));
    return map;
  }, [favorites]);

  const filteredCharacters = useMemo(() => {
    return characters.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchesAnime = animeFilter === 'all' || String(c.animeID) === String(animeFilter);
      return matchesSearch && matchesAnime;
    });
  }, [characters, search, animeFilter]);

  const handleToggleFavorite = async (character) => {
    if (!user) return;
    setBusyID(character.characterID);
    try {
      const existingFavoriteID = favoriteMap.get(character.characterID);
      if (existingFavoriteID) {
        await removeCharacterFavorite(existingFavoriteID);
      } else {
        await addCharacterFavorite(user.userID, character.characterID);
      }
      loadFavorites();
    } catch {
      setError('Could not update your character favorites right now.');
    } finally {
      setBusyID(null);
    }
  };

  const openCreate = () => {
    setForm({ ...emptyForm, animeID: animeOptions[0]?.id ?? '' });
    setError('');
    setFormOpen(true);
  };

  const openEdit = (character) => {
    setForm({
      characterID: character.characterID,
      name: character.name || '',
      description: character.description || '',
      role: character.role || '',
      imageUrl: character.imageUrl || '',
      animeID: character.animeID,
    });
    setError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.animeID) {
      setError('Name and Anime are required.');
      return;
    }

    setSaving(true);
    const payload = {
      characterID: form.characterID || 0,
      name: form.name.trim(),
      description: form.description.trim() || null,
      role: form.role.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      animeID: Number(form.animeID),
    };

    try {
      if (form.characterID) {
        await updateCharacter(payload);
      } else {
        await createCharacter(payload);
      }
      setFormOpen(false);
      loadCharacters();
    } catch {
      setError('Could not save this character. Please make sure the backend is running.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCharacter(deleteTarget.characterID);
      setDeleteTarget(null);
      loadCharacters();
    } catch {
      setError('Could not delete this character.');
    }
  };

  if (loading) return <Loader label="Loading characters..." />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Characters</h1>
          <p className="text-sm text-muted">
            {isAdmin
              ? 'Add, edit, or remove characters across the catalog.'
              : 'Browse every character across the catalog and save your favorites.'}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-dark"
          >
            + New Character
          </button>
        )}
      </div>

      <Alert message={error} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Search characters..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent sm:max-w-xs"
        />
        <select
          value={animeFilter}
          onChange={(e) => setAnimeFilter(e.target.value)}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent sm:max-w-xs"
        >
          <option value="all">All anime</option>
          {animeOptions.map((a) => (
            <option key={a.id} value={a.id}>{a.title}</option>
          ))}
        </select>
      </div>

      {filteredCharacters.length === 0 ? (
        <p className="rounded-md border border-border bg-surface-alt p-6 text-center text-sm text-muted">
          No characters match your search.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredCharacters.map((c) => (
            <CharacterCard
              key={c.characterID}
              character={c}
              isFavorite={favoriteMap.has(c.characterID)}
              busy={busyID === c.characterID}
              onToggleFavorite={!isAdmin && user ? handleToggleFavorite : null}
              onEdit={isAdmin ? openEdit : null}
              onDelete={isAdmin ? (ch) => setDeleteTarget(ch) : null}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setFormOpen(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-lg border border-border bg-surface p-5 shadow-lg"
          >
            <h3 className="font-display text-lg font-semibold text-ink">
              {form.characterID ? 'Edit Character' : 'Add New Character'}
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-ink">Name *</span>
                <input
                  className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-ink">Anime *</span>
                <select
                  className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  value={form.animeID}
                  onChange={(e) => setForm({ ...form, animeID: e.target.value })}
                >
                  <option value="">Select anime</option>
                  {animeOptions.map((a) => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-ink">Role</span>
                <input
                  placeholder="Main, Supporting, Antagonist..."
                  className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-ink">Image URL</span>
                <input
                  placeholder="https://..."
                  className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-ink">Description</span>
                <textarea
                  rows={3}
                  className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink transition hover:border-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-dark disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Character"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
