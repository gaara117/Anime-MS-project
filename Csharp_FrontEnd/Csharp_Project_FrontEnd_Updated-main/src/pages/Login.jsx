import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login, register, error } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const validateFields = () => {
    const errors = {};
    if (mode === 'register' && !username.trim()) {
      errors.username = 'Username is required.';
    }
    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!emailPattern.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 5) {
      errors.password = 'Password must be at least 5 characters long.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    if (mode === 'register') {
      // MUHIIM: GET /api/user (duplicate-email check) hadda waa Admin oo
      // kaliya, sidaa darteed halkan looma isticmaali karo qof aan login
      // ahayn. Backend-ku (Users.Email UNIQUE) ayaa isaga xakameynaya
      // duplicate-ka, register() (AuthContext) ayaana fariin ku tusi doonta
      // haddii ay dhacdo.
      await register(username.trim(), email.trim(), password);
    } else {
      await login(email.trim(), password);
    }
    setSubmitting(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-page__panel auth-page__panel--brand">
        <div className="auth-brand">
          <span className="auth-brand__mark">EP.01</span>
          <h1 className="auth-brand__title">Anime<b>MS</b></h1>
          <p className="auth-brand__tagline">
            Manage all anime, genres, studios, and users from one place and update them effortlessly.
          </p>
          <ul className="auth-brand__list">
            <li>Anime, Genre &amp; Studio CRUD</li>
            <li>Dashboard casri ah oo la dejin karo</li>
            <li>Role-based access: Admin / User</li>
          </ul>
        </div>
      </div>

      <div className="auth-page__panel auth-page__panel--form">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2 className="auth-form__title">{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
          <p className="auth-form__subtitle">
            {mode === 'login' ? 'Enter your credentials to access the admin panel.' : 'Create a new account to use the system.'}
          </p>

          <Alert message={error} />

          {mode === 'register' && (
            <label className="field">
              <span className="field__label">Username</span>
              <input
                className={`field__input ${fieldErrors.username ? 'field__input--invalid' : ''}`}
                placeholder="Your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              {fieldErrors.username && <span className="field__hint field__hint--error">{fieldErrors.username}</span>}
            </label>
          )}

          <label className="field">
            <span className="field__label">Email</span>
            <input
              type="email"
              className={`field__input ${fieldErrors.email ? 'field__input--invalid' : ''}`}
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {fieldErrors.email && <span className="field__hint field__hint--error">{fieldErrors.email}</span>}
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <input
              type="password"
              className={`field__input ${fieldErrors.password ? 'field__input--invalid' : ''}`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {fieldErrors.password && <span className="field__hint field__hint--error">{fieldErrors.password}</span>}
          </label>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>

          <p className="auth-form__switch">
            {mode === 'login' ? (
              <>Don’t have an account? <button type="button" onClick={() => setMode('register')}>Register</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => setMode('login')}>Sign in</button></>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
