import { useEffect, useState } from 'react';
import * as animeApi from '../../api/animeApi';
import { getAllGenres } from '../../api/genreApi';
import { getAllStudios } from '../../api/studioApi';
import * as agApi from '../../api/animeGenreApi';
import { buildAnimeCatalog } from '../../utils/animeUtils';
import { setPosterUrlForAnime } from '../../utils/posterStorage';
import { setTrailerUrlForAnime } from '../../utils/trailerStorage';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

const emptyForm = {
  title: '', description: '', episodes: 0, releaseYear: '', rating: '', studioID: '', genreIDs: [], posterUrl: '', trailerUrl: '',
};

export default function AnimeList() {
  const [anime, setAnime] = useState([]);
  const [genres, setGenres] = useState([]);
  const [studios, setStudios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingAnime, setEditingAnime] = useState(null); // full row incl. genreIDs, or null = create
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  
  // State-ka validation-ka khaladaadka foomka
  const [validationErrors, setValidationErrors] = useState({});

  const loadAll = () => {
    setLoading(true);
    Promise.all([animeApi.getAllAnime(), getAllGenres(), getAllStudios(), agApi.getAllAnimeGenre()])
      .then(([a, g, s, links]) => {
        setGenres(g.data);
        setStudios(s.data);
        setAnime(buildAnimeCatalog(a.data, g.data, s.data, links.data));
      })
      .catch(() => setError('The data could not be loaded. Please make sure the backend is running at https://localhost:7206.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadAll, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingAnime(null);
    setValidationErrors({});
    setFormOpen(true);
  };

  const openEdit = (a) => {
    setForm({
      title: a.title,
      description: a.description || '',
      episodes: a.episodes,
      releaseYear: a.releaseYear || '',
      rating: a.rating || '',
      studioID: a.studioID || '',
      genreIDs: a.genreIDs || [],
      posterUrl: a.posterUrl || '',
      trailerUrl: a.trailerUrl || '',
    });
    setEditingAnime(a);
    setValidationErrors({});
    setFormOpen(true);
  };

  const toggleGenre = (id) => {
    setForm((f) => ({
      ...f,
      genreIDs: f.genreIDs.includes(id) ? f.genreIDs.filter((g) => g !== id) : [...f.genreIDs, id],
    }));
  };

  const findNewestAnimeId = async () => {
    const res = await animeApi.getAllAnime();
    const sorted = [...res.data].sort((x, y) => y.animeID - x.animeID);
    return sorted[0]?.animeID;
  };

  const syncGenreLinks = async (animeID, newGenreIDs, oldGenreIDs) => {
    if (oldGenreIDs?.length > 0) {
      await agApi.deleteAnimeGenreByAnimeId(animeID, oldGenreIDs[0]);
    }
    for (const genreID of newGenreIDs) {
      await agApi.insertAnimeGenre(animeID, genreID);
    }
  };

  // Validation-ka la saxay ee AnimeList
  const validateForm = () => {
    const errors = {};
    const trimmedTitle = form.title.trim();
    
    // Title Validation - Laguma oggola nambar oo qura, waa inuu qoraal ku jiro
    if (!trimmedTitle) {
      errors.title = 'Title is required.';
    } else if (trimmedTitle.length < 2) {
      errors.title = 'Title must be at least 2 characters long.';
    } else if (/^\d+$/.test(trimmedTitle)) {
      errors.title = 'Title cannot be just numbers. Use letters or a mix of letters and numbers (e.g., "Mob Psycho 100").';
    }
    
    if (!form.description || !form.description.trim()) {
      errors.description = 'Description is required.';
    }
    
    if (form.episodes === '' || form.episodes === null || Number(form.episodes) < 0) {
      errors.episodes = 'Episodes field is required and cannot be negative.';
    }
    
    if (!form.releaseYear) {
      errors.releaseYear = 'Release year is required.';
    } else {
      const year = Number(form.releaseYear);
      const currentYear = new Date().getFullYear();
      if (year < 1900 || year > currentYear + 5) {
        errors.releaseYear = `Enter a valid year between 1900 and ${currentYear + 5}.`;
      }
    }
    
    if (form.rating === '' || form.rating === null) {
      errors.rating = 'Rating is required.';
    } else {
      const rate = Number(form.rating);
      if (rate < 0 || rate > 10) {
        errors.rating = 'Rating must be between 0 and 10.';
      }
    }

    if (!form.studioID) {
      errors.studioID = 'Please select a studio.';
    }

    if (!form.genreIDs || form.genreIDs.length === 0) {
      errors.genreIDs = 'Please select at least one genre.';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return; 
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      episodes: Number(form.episodes) || 0,
      releaseYear: form.releaseYear ? Number(form.releaseYear) : null,
      rating: form.rating ? Number(form.rating) : null,
      studioID: form.studioID ? Number(form.studioID) : null,
    };
    try {
      let savedAnimeId = editingAnime?.animeID;
      if (editingAnime) {
        await animeApi.updateAnime({ ...payload, animeID: editingAnime.animeID });
        await syncGenreLinks(editingAnime.animeID, form.genreIDs, editingAnime.genreIDs);
      } else {
        await animeApi.createAnime(payload);
        const newId = await findNewestAnimeId();
        savedAnimeId = newId;
        if (newId) await syncGenreLinks(newId, form.genreIDs, []);
      }
      if (savedAnimeId) {
        setPosterUrlForAnime(savedAnimeId, form.posterUrl || '');
        setTrailerUrlForAnime(savedAnimeId, form.trailerUrl || '');
      }
      setFormOpen(false);
      loadAll();
    } catch (err) {
      setError('Saving failed. Please make sure the backend is running and all required fields are filled in.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await animeApi.deleteAnime(deleteTarget.animeID);
      setDeleteTarget(null);
      loadAll();
    } catch {
      setError('Deletion failed.');
    }
  };

  if (loading) return <Loader label="Loading anime..." />;

  const visibleAnime = anime.filter((item) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return [item.animeID, item.title, item.studioName, item.description, item.genreNames?.join(' ')].some((value) =>
      String(value || '').toLowerCase().includes(query)
    );
  });

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Anime Management</h1>
          <p className="page-header__subtitle">Add, update, or remove anime entries from the system.</p>
        </div>
        <div className="page-header__actions">
          <span className="page-header__pill"><strong>{anime.length}</strong> anime</span>
          <button className="btn btn--primary" onClick={openCreate}>+ New Anime</button>
        </div>
      </div>

      <div className="page-stats">
        <div className="page-stat">
          <span className="page-stat__value">{anime.length}</span>
          <span className="page-stat__label">Total anime</span>
        </div>
        <div className="page-stat">
          <span className="page-stat__value">{genres.length}</span>
          <span className="page-stat__label">Genres</span>
        </div>
        <div className="page-stat">
          <span className="page-stat__value">{studios.length}</span>
          <span className="page-stat__label">Studios</span>
        </div>
      </div>

      <Alert message={error} />

      <div className="panel panel--compact">
        <label className="field field--search">
          <span className="field__label">Search anime</span>
          <input
            className="field__input"
            placeholder="Search by title, studio, description, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Title</th><th>Studio</th><th>Genres</th><th>Episodes</th><th>Year</th><th>Rating</th><th></th>
            </tr>
          </thead>
          <tbody>
            {visibleAnime.map((a) => (
              <tr key={a.animeID}>
                <td className="mono">{a.animeID}</td>
                <td>{a.title}</td>
                <td>{a.studioName || '—'}</td>
                <td>
                  {a.genreNames?.map((g) => <span className="tag" key={g}>{g}</span>)}
                </td>
                <td className="mono">{a.episodes}</td>
                <td className="mono">{a.releaseYear || '—'}</td>
                <td className="mono">{a.rating ?? '—'}</td>
                <td className="table__actions">
                  <button className="btn btn--sm btn--ghost" onClick={() => openEdit(a)}>Edit</button>
                  <button className="btn btn--sm btn--danger-ghost" onClick={() => setDeleteTarget(a)}>Delete</button>
                </td>
              </tr>
            ))}
            {visibleAnime.length === 0 && (
              <tr><td colSpan={8} className="empty-state">No anime has been added yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <form className="modal modal--wide" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <div className="modal__hero">
              <div className="modal__hero-badge">✨ Anime Editor</div>
              <h3 className="modal__title">{editingAnime ? 'Edit Anime' : 'Add New Anime'}</h3>
              <p className="modal__hero-text">Craft a polished anime entry with a poster, description, and metadata in one place.</p>
            </div>

            <div className="form-grid">
              <label className="field field--span2">
                <span className="field__label">Title *</span>
                <input className="field__input" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
                {validationErrors.title && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.title}</small>}
              </label>

              <label className="field field--span2">
                <span className="field__label">Description *</span>
                <textarea className="field__input" rows={3} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
                {validationErrors.description && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.description}</small>}
              </label>

              <label className="field field--span2">
                <span className="field__label">Poster URL (Optional)</span>
                <input className="field__input" type="url" value={form.posterUrl}
                  onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
                  placeholder="https://example.com/poster.jpg" />
                <small className="field__hint">Paste a direct image link to use as this anime's poster.</small>
              </label>

              <label className="field field--span2">
                <span className="field__label">Trailer URL (Optional)</span>
                <input className="field__input" type="url" value={form.trailerUrl}
                  onChange={(e) => setForm({ ...form, trailerUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..." />
                <small className="field__hint">Link to the trailer (e.g. YouTube). Shown as a "Watch Trailer" button on the anime's details page.</small>
              </label>

              <label className="field">
                <span className="field__label">Episodes *</span>
                <input type="number" className="field__input" value={form.episodes}
                  onChange={(e) => setForm({ ...form, episodes: e.target.value })} />
                {validationErrors.episodes && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.episodes}</small>}
              </label>

              <label className="field">
                <span className="field__label">Release Year *</span>
                <input type="number" className="field__input" value={form.releaseYear}
                  onChange={(e) => setForm({ ...form, releaseYear: e.target.value })} />
                {validationErrors.releaseYear && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.releaseYear}</small>}
              </label>

              <label className="field">
                <span className="field__label">Rating (0-10) *</span>
                <input type="number" step="0.1" className="field__input" value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })} />
                {validationErrors.rating && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.rating}</small>}
              </label>

              <label className="field">
                <span className="field__label">Studio *</span>
                <select className="field__input" value={form.studioID}
                  onChange={(e) => setForm({ ...form, studioID: e.target.value })}>
                  <option value="">-- Select Studio --</option>
                  {studios.map((s) => (
                    <option key={s.studioID} value={s.studioID}>{s.studioName}</option>
                  ))}
                </select>
                {validationErrors.studioID && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.studioID}</small>}
              </label>

              <div className="field field--span2">
                <span className="field__label">Genres *</span>
                <div className="checkbox-group">
                  {genres.map((g) => (
                    <label className="checkbox-chip" key={g.genreID}>
                      <input
                        type="checkbox"
                        checked={form.genreIDs.includes(g.genreID)}
                        onChange={() => toggleGenre(g.genreID)}
                      />
                      {g.genreName}
                    </label>
                  ))}
                </div>
                {validationErrors.genreIDs && <small style={{ color: 'red', display: 'block', marginTop: '5px' }}>{validationErrors.genreIDs}</small>}
              </div>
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

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Anime"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}