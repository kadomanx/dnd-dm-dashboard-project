import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { UserProfile, Role } from '../types';

interface AuthContextType {
  user: any;
  profile: UserProfile | null;
  loading: boolean;
  loginProvider: (role: Role) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('mockProfile');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      localStorage.setItem('mockProfile', JSON.stringify(profile));
    } else {
      localStorage.removeItem('mockProfile');
    }
  }, [profile]);

  const loginProvider = async (role: Role) => {
    const mockId = role === 'dm' ? 'mock-dm-123' : 'mock-player-456';
    setProfile({
      id: mockId,
      email: `${role}@test.com`,
      role: role,
      createdAt: null as any
    });
  };

  const logout = async () => {
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user: profile, profile, loading, loginProvider, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

