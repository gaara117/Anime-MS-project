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

const emptyForm = { name: '', description: '', role: '', imageUrl: '', animeID: '' };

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

  // Admin-only: create/edit/delete state
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingCharacter, setEditingCharacter] = useState(null); // null = create mode
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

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
  useEffect(loadFavorites, [user, isAdmin]);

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
    if (!user || isAdmin) return;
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

  // ---- Admin-only CRUD handlers ----

  const openCreate = () => {
    setForm(emptyForm);
    setEditingCharacter(null);
    setValidationErrors({});
    setFormOpen(true);
  };

  const openEdit = (c) => {
    setForm({
      name: c.name || '',
      description: c.description || '',
      role: c.role || '',
      imageUrl: c.imageUrl || '',
      animeID: c.animeID || '',
    });
    setEditingCharacter(c);
    setValidationErrors({});
    setFormOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = form.name.trim();

    if (!trimmedName) {
      errors.name = 'Name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters long.';
    }

    if (!form.animeID) {
      errors.animeID = 'Please select an anime.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      role: form.role.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      animeID: Number(form.animeID),
    };
    try {
      if (editingCharacter) {
        await updateCharacter({ ...payload, characterID: editingCharacter.characterID });
      } else {
        await createCharacter(payload);
      }
      setFormOpen(false);
      loadCharacters();
    } catch {
      setError('Saving failed. Please make sure the backend is running and all required fields are filled in.');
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
      setError('Deletion failed.');
    }
  };

  if (loading) return <Loader label="Loading characters..." />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Characters</h1>
          <p className="text-sm text-muted">
            {isAdmin
              ? 'Add, update, or remove characters from the catalog.'
              : 'Browse every character across the catalog and save your favorites.'}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn--primary" onClick={openCreate}>+ New Character</button>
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
              isAdmin={isAdmin}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {isAdmin && formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <form className="modal modal--wide" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <div className="modal__hero">
              <div className="modal__hero-badge">✨ Character Editor</div>
              <h3 className="modal__title">{editingCharacter ? 'Edit Character' : 'Add New Character'}</h3>
              <p className="modal__hero-text">Add a character, tie it to an anime, and give it a role and image.</p>
            </div>

            <div className="form-grid">
              <label className="field field--span2">
                <span className="field__label">Name *</span>
                <input className="field__input" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {validationErrors.name && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.name}</small>}
              </label>

              <label className="field field--span2">
                <span className="field__label">Description</span>
                <textarea className="field__input" rows={3} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </label>

              <label className="field">
                <span className="field__label">Role</span>
                <input className="field__input" value={form.role}
                  placeholder="Main, Supporting, Antagonist..."
                  onChange={(e) => setForm({ ...form, role: e.target.value })} />
              </label>

              <label className="field">
                <span className="field__label">Anime *</span>
                <select className="field__input" value={form.animeID}
                  onChange={(e) => setForm({ ...form, animeID: e.target.value })}>
                  <option value="">-- Select Anime --</option>
                  {animeOptions.map((a) => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
                {validationErrors.animeID && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.animeID}</small>}
              </label>

              <label className="field field--span2">
                <span className="field__label">Image URL (Optional)</span>
                <input className="field__input" type="url" value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://example.com/character.jpg" />
              </label>
            </div>

            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isAdmin && (
        <ConfirmModal
          open={!!deleteTarget}
          title="Delete Character"
          message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
