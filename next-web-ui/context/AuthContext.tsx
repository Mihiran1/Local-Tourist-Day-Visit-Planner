"use client";

import { createContext, useState, useContext, useEffect, type ReactNode } from 'react';

// Type definition for a user's details
interface User {
  email: string;
  role: string;
}

// Type definition for all values exposed by the Auth context
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  mounted: boolean; // true once the client has hydrated — use this to gate user-dependent UI
  login: (token: string, userData: User) => void;
  logout: () => void;
}

// 1. Create the Auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 2. Provider component — responsible for sharing auth state with child components
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Start as null on both server AND client so SSR and first client render match (prevents hydration mismatch)
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  // After the client mounts, read localStorage and restore the session.
  // We suppress set-state-in-effect here because this is a deliberate one-time
  // hydration from localStorage — not a reactive subscription — and it must run
  // after mount so the initial render matches the server.
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(JSON.parse(storedUser));
      } catch { /* ignore corrupt storage */ }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Login function — saves the token and user data to localStorage
  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  // Logout function — clears auth state and localStorage
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, mounted, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom hook — allows other components to easily access auth data
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
