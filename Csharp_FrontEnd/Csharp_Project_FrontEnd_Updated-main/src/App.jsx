import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import DashboardLayout from './pages/DashboardLayout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import AnimeBrowse from './pages/AnimeBrowse';
import AnimeDetails from './pages/AnimeDetails';
import UserProfile from './pages/UserProfile';
import Unauthorized from './pages/Unauthorized';
import AnimeList from './pages/anime/AnimeList';
import GenreList from './pages/genre/GenreList';
import StudioList from './pages/studio/StudioList';
import UserList from './pages/user/UserList';
import Character from './pages/Character';
import MyFavorites from './pages/favorite/MyFavorites';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Home />} />

              {/* Available to BOTH regular Users and Admins — read-only browsing,
                  own profile, own favorites/reviews. Characters is shared too:
                  Admin manages (add/update/delete), User can only favorite. */}
              <Route path="anime-browse" element={<AnimeBrowse />} />
              <Route path="anime-browse/:id" element={<AnimeDetails />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="characters" element={<Character />} />

              {/* User-only screens — Admin doesn't need a personal favorites list. */}
              <Route element={<ProtectedRoute blockAdmin />}>
                <Route path="my-favorites" element={<MyFavorites />} />
              </Route>

              {/* Admin-only management screens */}
              <Route element={<ProtectedRoute requireAdmin />}>
                <Route path="overview" element={<Dashboard />} />
                <Route path="anime" element={<AnimeList />} />
                <Route path="genres" element={<GenreList />} />
                <Route path="studios" element={<StudioList />} />
                <Route path="users" element={<UserList />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
