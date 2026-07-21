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

              {/* Own profile — both Users and Admins */}
              <Route path="profile" element={<UserProfile />} />

              {/* Characters — Admin can Create/Update/Delete characters here,
                  regular Users can browse + favorite (fiiri Character.jsx —
                  UI-ga waxaa lagu kala saaraa isAdmin). */}
              <Route path="characters" element={<Character />} />

              {/* User-only screens — Admin-ku wuxuu leeyahay AnimeList.jsx
                  (bogga maamulka) meesha halkan, sidaa darteed anime-browse
                  (bogga lagu daawado) iyo my-favorites (favorites gaarka ah)
                  waa Users oo kaliya. */}
              <Route element={<ProtectedRoute blockAdmin />}>
                <Route path="anime-browse" element={<AnimeBrowse />} />
                <Route path="anime-browse/:id" element={<AnimeDetails />} />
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
