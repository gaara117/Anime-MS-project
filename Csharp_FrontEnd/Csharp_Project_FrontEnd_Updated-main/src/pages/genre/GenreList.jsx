import { useEffect, useState } from 'react';
import * as genreApi from '../../api/genreApi';
import * as animeApi from '../../api/animeApi';
import * as agApi from '../../api/animeGenreApi';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

export default function GenreList() {
  const [genres, setGenres] = useState([]);
  const [animeGenres, setAnimeGenres] = useState([]); // Xiriirka anime iyo genre
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null); // full row or null
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  // State-ka lagu kaydiyo khaladaadka validation-ka foomka
  const [validationErrors, setValidationErrors] = useState({});

  const load = () => {
    setLoading(true);
    // Waxaan wada dhalineynaa Genres iyo Xiriirka AnimeGenre si aan u xisaabino isticmaalka
    Promise.all([genreApi.getAllGenres(), agApi.getAllAnimeGenre()])
      .then(([genreRes, agRes]) => {
        setGenres(genreRes.data);
        setAnimeGenres(agRes.data);
      })
      .catch(() => setError('Genres could not be loaded. Please make sure the backend is running.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Shaqo xisaabinaysa inta jeer ee genre ID la isticmaalay
  const getGenreUsageCount = (genreID) => {
    return animeGenres.filter((ag) => ag.genreID === genreID).length;
  };

  // Shaqo soo helaysa magaca genre-ga ugu isticmaalka badan
  const getMostUsedGenre = () => {
    if (genres.length === 0 || animeGenres.length === 0) return '—';
    
    let maxCount = 0;
    let mostUsed = '—';

    genres.forEach((g) => {
      const count = getGenreUsageCount(g.genreID);
      if (count > maxCount) {
        maxCount = count;
        mostUsed = `${g.genreName} (${count} times)`;
      }
    });

    return mostUsed;
  };

  const openCreate = () => { 
    setName(''); 
    setEditing(null); 
    setValidationErrors({}); 
    setFormOpen(true); 
  };
  
  const openEdit = (g) => { 
    setName(g.genreName); 
    setEditing(g); 
    setValidationErrors({}); 
    setFormOpen(true); 
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = name.trim();
    
    if (!trimmedName) {
      errors.name = 'Genre name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Genre name must be at least 2 characters long.';
    } else if (/^\d+$/.test(trimmedName)) {
      errors.name = 'Genre name cannot be just numbers. Use letters or a mix of letters and numbers.';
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
    try {
      if (editing) await genreApi.updateGenre({ genreID: editing.genreID, genreName: name.trim() });
      else await genreApi.createGenre({ genreName: name.trim() });
      setFormOpen(false);
      load();
    } catch (err) {
      setError('Saving failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await genreApi.deleteGenre(deleteTarget.genreID);
      setDeleteTarget(null);
      load();
    } catch {
      setError('Deletion failed.');
    }
  };

  if (loading) return <Loader label="Loading genres..." />;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Genre Management</h1>
          <p className="page-header__subtitle">Manage the anime genres in the system.</p>
        </div>
        <div className="page-header__actions">
          <span className="page-header__pill"><strong>{genres.length}</strong> genres</span>
          <button className="btn btn--primary" onClick={openCreate}>+ New Genre</button>
        </div>
      </div>

      {/* Qaybta Stats-ka oo lagu soo daray Most Used Genre */}
      <div className="page-stats">
        <div className="page-stat">
          <span className="page-stat__value">{genres.length}</span>
          <span className="page-stat__label">Genres available</span>
        </div>
        <div className="page-stat">
          <span className="page-stat__value" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
            {getMostUsedGenre()}
          </span>
          <span className="page-stat__label">Most Used Genre</span>
        </div>
      </div>

      <Alert message={error} />

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Genre Name</th>
              <th>Usage Count</th> {/* Tiir cusub oo tusa inta jeer ee la isticmaalay */}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {genres.map((g) => {
              const usageCount = getGenreUsageCount(g.genreID);
              return (
                <tr key={g.genreID}>
                  <td className="mono">{g.genreID}</td>
                  <td>{g.genreName}</td>
                  <td>
                    <span className={`pill ${usageCount > 0 ? 'pill--active' : ''}`}>
                      {usageCount} {usageCount === 1 ? 'anime' : 'animes'}
                    </span>
                  </td>
                  <td className="table__actions">
                    <button className="btn btn--sm btn--ghost" onClick={() => openEdit(g)}>Edit</button>
                    <button className="btn btn--sm btn--danger-ghost" onClick={() => setDeleteTarget(g)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {genres.length === 0 && <tr><td colSpan={4} className="empty-state">No genres have been added yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <h3 className="modal__title">{editing ? 'Edit Genre' : 'Add New Genre'}</h3>
            <label className="field">
              <span className="field__label">Genre Name *</span>
              <input className="field__input" value={name} onChange={(e) => setName(e.target.value)} />
              {validationErrors.name && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.name}</small>}
            </label>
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
        title="Delete Genre"
        message={`Are you sure you want to delete "${deleteTarget?.genreName}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}