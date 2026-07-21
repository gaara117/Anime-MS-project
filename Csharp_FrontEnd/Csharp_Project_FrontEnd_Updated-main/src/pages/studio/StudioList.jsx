import { useEffect, useState } from 'react';
import * as studioApi from '../../api/studioApi';
import * as animeApi from '../../api/animeApi';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

const emptyForm = { studioName: '', foundedYear: '', country: 'Japan' };

export default function StudioList() {
  const [studios, setStudios] = useState([]);
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const load = () => {
    setLoading(true);
    Promise.all([studioApi.getAllStudios(), animeApi.getAllAnime()])
      .then(([studioRes, animeRes]) => {
        setStudios(studioRes.data);
        setAnimeList(animeRes.data);
      })
      .catch(() => setError('Studios could not be loaded. Please make sure the backend is running.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const getStudioUsageCount = (studioID) => {
    return animeList.filter((anime) => anime.studioID === studioID).length;
  };

  // Nidaaminta darajada (Ranking): Ka ugu anime-yada badan ayaa soo hormaraya
  const rankedStudios = [...studios].sort((a, b) => getStudioUsageCount(b.studioID) - getStudioUsageCount(a.studioID));

  const openCreate = () => { 
    setForm(emptyForm); 
    setEditing(null); 
    setValidationErrors({}); 
    setFormOpen(true); 
  };

  const openEdit = (s) => {
    setForm({ studioName: s.studioName, foundedYear: s.foundedYear || '', country: s.country || 'Japan' });
    setEditing(s);
    setValidationErrors({}); 
    setFormOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = form.studioName.trim();
    const trimmedCountry = form.country.trim();

    if (!trimmedName) {
      errors.studioName = 'Studio name is required.';
    } else if (trimmedName.length < 2) {
      errors.studioName = 'Studio name must be at least 2 characters long.';
    } else if (/^\d+$/.test(trimmedName)) {
      errors.studioName = 'Studio name cannot be just numbers.';
    }

    if (!form.foundedYear) {
      errors.foundedYear = 'Founded year is required.';
    } else {
      const year = Number(form.foundedYear);
      const currentYear = new Date().getFullYear();
      if (year < 1900 || year > currentYear) {
        errors.foundedYear = `Enter a valid year (1900-${currentYear}).`;
      }
    }

    if (!trimmedCountry) errors.country = 'Country is required.';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateForm()) return;

    setSaving(true);
    const payload = {
      studioName: form.studioName.trim(),
      foundedYear: Number(form.foundedYear),
      country: form.country.trim(),
    };
    try {
      if (editing) await studioApi.updateStudio({ ...payload, studioID: editing.studioID });
      else await studioApi.createStudio(payload);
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
      await studioApi.deleteStudio(deleteTarget.studioID);
      setDeleteTarget(null);
      load();
    } catch {
      setError('Deletion failed.');
    }
  };

  if (loading) return <Loader label="Loading studios..." />;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Studio Leaderboard</h1>
          <p className="page-header__subtitle">Studios ranked by their total anime production.</p>
        </div>
        <div className="page-header__actions">
          <span className="page-header__pill"><strong>{studios.length}</strong> Studios</span>
          <button className="btn btn--primary" onClick={openCreate}>+ New Studio</button>
        </div>
      </div>

      {/* QAYBTA STATS-KA: Halkan dhamaan way wada muuqdaan iyagoo naqshaddaada saxda ah wata */}
      <div className="page-stats" style={{  }}>
        {rankedStudios.map((s, index) => {
          const count = getStudioUsageCount(s.studioID);
          return (
            <div key={s.studioID} className="page-stat">
              <span className="page-stat__value">
                {index === 0 && count > 0 ? '': ''}{`${count} animes`}
              </span>
              <span className="page-stat__label">
                Rank {index + 1} — {s.studioName}
              </span>
            </div>
          );
        })}
      </div>

      <Alert message={error} />

      {/* Jadwalka Guud */}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Studio Name</th>
              <th>Founded</th>
              <th>Country</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rankedStudios.map((s, index) => {
              const count = getStudioUsageCount(s.studioID);
              return (
                <tr key={s.studioID}>
                  <td className="mono"><strong>#{index + 1}</strong></td>
                  <td><strong>{s.studioName}</strong></td>
                  <td className="mono">{s.foundedYear || '—'}</td>
                  <td>{s.country}</td>
                  <td>
                    <span className={`pill ${count > 0 ? 'pill--active' : ''}`}>
                      {count} {count === 1 ? 'anime' : 'animes'}
                    </span>
                  </td>
                  <td className="table__actions">
                    <button className="btn btn--sm btn--ghost" onClick={() => openEdit(s)}>Edit</button>
                    <button className="btn btn--sm btn--danger-ghost" onClick={() => setDeleteTarget(s)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {studios.length === 0 && <tr><td colSpan={6} className="empty-state">No studios found.</td></tr>}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <h3 className="modal__title">{editing ? 'Edit Studio' : 'Add New Studio'}</h3>
            <div className="form-grid">
              <label className="field field--span2">
                <span className="field__label">Studio Name *</span>
                <input className="field__input" value={form.studioName}
                  onChange={(e) => setForm({ ...form, studioName: e.target.value })} />
                {validationErrors.studioName && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.studioName}</small>}
              </label>
              <label className="field">
                <span className="field__label">Founded Year *</span>
                <input type="number" className="field__input" value={form.foundedYear}
                  onChange={(e) => setForm({ ...form, foundedYear: e.target.value })} />
                {validationErrors.foundedYear && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.foundedYear}</small>}
              </label>
              <label className="field">
                <span className="field__label">Country *</span>
                <input className="field__input" value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })} />
                {validationErrors.country && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.country}</small>}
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

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Studio"
        message={`Are you sure you want to delete "${deleteTarget?.studioName}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}