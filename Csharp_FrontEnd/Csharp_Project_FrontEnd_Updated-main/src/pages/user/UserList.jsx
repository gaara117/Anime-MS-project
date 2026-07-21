import { useEffect, useState } from 'react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

const emptyForm = { username: '', email: '', passwordHash: '' };

// MUHIIM: Admin-ku halkan KAMA badali karo username/email/password user kale
// (fiiri UserController.UpdateUser — endpoint-kaas hadda waa mid user-ku
// isaga oo kaliya isticmaalo, akoonkiisa gaarka ah). Admin-ku wuxuu KALIYA
// leeyahay laba awood: Delete, iyo Suspend/Unsuspend (joojinta login-ka
// user-ka ilaa la dib-u-fasaxo).
export default function UserList() {
  const { user: currentUser, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [suspendingID, setSuspendingID] = useState(null);

  const [validationErrors, setValidationErrors] = useState({});

  const load = () => {
    setLoading(true);
    userApi.getAllUsers()
      .then((res) => setUsers(res.data))
      .catch(() => setError('Users could not be loaded. Please make sure the backend is running.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(emptyForm);
    setValidationErrors({});
    setFormOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedUsername = form.username.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedUsername) {
      errors.username = 'Username is required.';
    } else if (trimmedUsername.length < 3) {
      errors.username = 'Username must be at least 3 characters long.';
    } else if (/^\d+$/.test(trimmedUsername)) {
      errors.username = 'Username cannot be just numbers. Use letters or a mix of letters and numbers.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.passwordHash) {
      errors.passwordHash = 'Password is required for new users.';
    } else if (form.passwordHash.length < 5) {
      errors.passwordHash = 'Password must be at least 5 characters long.';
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
      username: form.username.trim(),
      email: form.email.trim(),
      role: 'User',
      passwordHash: form.passwordHash,
    };

    try {
      await userApi.createUser(payload);
      setFormOpen(false);
      load();
    } catch {
      setError('Saving failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSuspend = async (u) => {
    setSuspendingID(u.userID);
    setError('');
    try {
      if (u.isSuspended) {
        await userApi.unsuspendUser(u.userID);
      } else {
        await userApi.suspendUser(u.userID);
      }
      load();
    } catch {
      setError('Could not update this user\'s suspension status.');
    } finally {
      setSuspendingID(null);
    }
  };

  const handleDelete = async () => {
    try {
      const wasSelf = deleteTarget.userID === currentUser?.userID;
      await userApi.deleteUser(deleteTarget.userID);
      setDeleteTarget(null);
      if (wasSelf) {
        logout();
      } else {
        load();
      }
    } catch {
      setError('Deletion failed.');
    }
  };

  if (loading) return <Loader label="Loading users..." />;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">User Management</h1>
          <p className="page-header__subtitle">
            Delete accounts, or suspend a user's login access without deleting their data.
          </p>
        </div>
        <div className="page-header__actions">
          <span className="page-header__pill"><strong>{users.length}</strong> users</span>
          <button className="btn btn--primary" onClick={openCreate}>+ New User</button>
        </div>
      </div>

      <div className="page-stats">
        <div className="page-stat">
          <span className="page-stat__value">{users.length}</span>
          <span className="page-stat__label">Total users</span>
        </div>
        <div className="page-stat">
          <span className="page-stat__value">{users.filter((u) => u.isSuspended).length}</span>
          <span className="page-stat__label">Suspended</span>
        </div>
      </div>
      <p className="page-header__subtitle" style={{ marginTop: '-8px', marginBottom: '16px' }}>
        Note: the Admin account (group7@gmail.com) is fixed and does not appear here.
        User accounts can no longer be edited by the Admin — only deleted or suspended.
      </p>

      <Alert message={error} />

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.userID}>
                <td className="mono">{u.userID}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge badge--${u.role === 'Admin' ? 'admin' : 'user'}`}>{u.role}</span>
                </td>
                <td>
                  {u.isSuspended ? (
                    <span className="badge badge--danger">Suspended</span>
                  ) : (
                    <span className="badge badge--success">Active</span>
                  )}
                </td>
                <td className="table__actions">
                  <button
                    className={`btn btn--sm ${u.isSuspended ? 'btn--primary' : 'btn--ghost'}`}
                    disabled={suspendingID === u.userID}
                    onClick={() => handleToggleSuspend(u)}
                  >
                    {suspendingID === u.userID ? 'Please wait...' : u.isSuspended ? 'Unsuspend' : 'Suspend'}
                  </button>
                  <button className="btn btn--sm btn--danger-ghost" onClick={() => setDeleteTarget(u)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan={6} className="empty-state">No users have been added yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <h3 className="modal__title">Add New User</h3>
            <div className="form-grid">
              <label className="field field--span2">
                <span className="field__label">Username *</span>
                <input className="field__input" value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })} />
                {validationErrors.username && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.username}</small>}
              </label>
              <label className="field field--span2">
                <span className="field__label">Email *</span>
                <input className="field__input" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
                {validationErrors.email && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.email}</small>}
              </label>
              <label className="field">
                <span className="field__label">Password *</span>
                <input type="password" className="field__input" value={form.passwordHash}
                  onChange={(e) => setForm({ ...form, passwordHash: e.target.value })} />
                {validationErrors.passwordHash && <small style={{ color: 'red', marginTop: '5px', display: 'block' }}>{validationErrors.passwordHash}</small>}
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
        title="Delete User"
        message={
          deleteTarget?.userID === currentUser?.userID
            ? `This is your own account. If you delete "${deleteTarget?.username}", you will be signed out. Are you sure?`
            : `Are you sure you want to delete "${deleteTarget?.username}"?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
