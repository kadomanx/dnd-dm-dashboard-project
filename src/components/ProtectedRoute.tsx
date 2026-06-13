import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';

export function ProtectedRoute({ allowedRole }: { allowedRole?: Role }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-slate-600 border-t-red-500 rounded-full animate-spin" />
          <p>Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && profile.role !== allowedRole) {
    if (profile.role === 'dm') return <Navigate to="/dm-dashboard" replace />;
    if (profile.role === 'player') return <Navigate to={`/player/${profile.id}`} replace />;
  }

  return <Outlet />;
}
