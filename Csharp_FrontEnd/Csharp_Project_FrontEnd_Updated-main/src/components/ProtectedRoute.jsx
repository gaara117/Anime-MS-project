import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ requireAdmin = false, blockAdmin = false }) {
  const { user, isAdmin } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && user.role !== 'Admin') return <Navigate to="/unauthorized" replace />;
  // Bogagga user-ka caadiga ah (Characters, My Favorites, iwm) — Admin-ku
  // halkan kuma baahna, sidaa darteed waxaan ku celinaynaa Dashboard-kiisa.
  if (blockAdmin && isAdmin) return <Navigate to="/dashboard/overview" replace />;

  return <Outlet />;
}
