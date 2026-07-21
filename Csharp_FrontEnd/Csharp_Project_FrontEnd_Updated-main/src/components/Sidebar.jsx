import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const icons = {
  home: 'M3 11.5 12 4l9 7.5M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9',
  dashboard: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  anime: 'M12 3 3 8l9 5 9-5-9-5ZM3 8v8l9 5 9-5V8M12 13v8',
  genre: 'M12 3 4 12l8 9 8-9-8-9ZM12 3v18',
  studio: 'M3 21h18M6 21V9l6-4 6 4v12M10 21v-6h4v6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.5-7 8-7s8 3 8 7',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM15 9l-2 6-6 2 2-6 6-2Z',
  profile: 'M20 21a8 8 0 1 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  heart: 'M12 21s-7.5-4.6-10-9.3C.5 8 2 4.5 5.5 4c2-.3 3.7.7 6.5 3.3C14.8 4.7 16.5 3.7 18.5 4 22 4.5 23.5 8 22 11.7 19.5 16.4 12 21 12 21Z',
};

const Icon = ({ path }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

export default function Sidebar({ open }) {
  const { isAdmin } = useAuth();

  const links = [
    { to: '/dashboard', label: 'Home', icon: icons.home, end: true },
    ...(!isAdmin ? [{ to: '/dashboard/anime-browse', label: 'Browse Anime', icon: icons.compass }] : []),
    { to: '/dashboard/characters', label: 'Characters', icon: icons.user },
    ...(!isAdmin ? [{ to: '/dashboard/my-favorites', label: 'My Favorites', icon: icons.heart }] : []),
    { to: '/dashboard/profile', label: 'My Profile', icon: icons.profile },
    ...(isAdmin ? [{ to: '/dashboard/overview', label: 'Dashboard', icon: icons.dashboard, admin: true }] : []),
    ...(isAdmin ? [{ to: '/dashboard/anime', label: 'Anime', icon: icons.anime, admin: true }] : []),
    ...(isAdmin ? [{ to: '/dashboard/genres', label: 'Genres', icon: icons.genre, admin: true }] : []),
    ...(isAdmin ? [{ to: '/dashboard/studios', label: 'Studios', icon: icons.studio, admin: true }] : []),
    ...(isAdmin ? [{ to: '/dashboard/users', label: 'Users', icon: icons.user, admin: true }] : []),
  ];

  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark">Group.7</span>
        <span className="sidebar__brand-text">Anime<b>MS</b></span>
      </div>

      <nav className="sidebar__nav">
        {links.map((link, i) => (
          <div key={link.to}>
            {link.admin && !links[i - 1]?.admin && (
              <div className="sidebar__section-label">Administration</div>
            )}
            <NavLink
              to={link.to}
              end={link.end}
              className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            >
              <span className="sidebar__link-icon"><Icon path={link.icon} /></span>
              <span>{link.label}</span>
            </NavLink>
          </div>
        ))}
      </nav>

      <div className="sidebar__footer">
        <span className="sidebar__footer-label">{isAdmin ? 'Admin Access' : 'Standard Access'}</span>
      </div>
    </aside>
  );
}
