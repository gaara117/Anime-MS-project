import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const initials = (user?.username || 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar">
      <button className="navbar__burger" onClick={onToggleSidebar} aria-label="Toggle menu">
        <span />
        <span />
        <span />
      </button>

      <div className="navbar__title">
        <span className="navbar__eyebrow">Anime Management System</span>
      </div>

      <div className="navbar__right">
        <button
          className="navbar__theme-toggle"
          onClick={toggleTheme}
          type="button"
          aria-label="Toggle dark and light theme"
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <span className={`navbar__role-badge navbar__role-badge--${user?.role === 'Admin' ? 'admin' : 'user'}`}>
          {user?.role}
        </span>
        <div className="navbar__avatar" title={user?.email}>{initials}</div>
        <div className="navbar__user-info">
          <span className="navbar__username">{user?.username}</span>
          <span className="navbar__email">{user?.email}</span>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
