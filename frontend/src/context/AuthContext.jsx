import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, isConfigured } from '../config/firebase';
import api, { setAuthToken } from '../config/api';

const AuthContext = createContext(null);

const DEMO_USERS = {
  'admin@agarwaltaxcon.com': {
    password: 'admin123',
    role: 'admin',
    name: 'Admin User',
    uid: 'demo-admin',
  },
  'telecaller@agarwaltaxcon.com': {
    password: 'tele123',
    role: 'telecaller',
    name: 'Demo Telecaller',
    uid: 'demo-telecaller',
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (token) => {
    setAuthToken(token);
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const token = await firebaseUser.getIdToken();
        await fetchProfile(token);
      } else {
        setUser(null);
        setAuthToken(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [fetchProfile]);

  const login = async (email, password) => {
    if (!isConfigured) {
      const demo = DEMO_USERS[email];
      if (!demo || demo.password !== password) {
        throw new Error('Invalid credentials. Use admin@agarwaltaxcon.com / admin123');
      }
      const userData = { email, role: demo.role, name: demo.name, uid: demo.uid };
      setAuthToken('demo-token');
      setUser(userData);
      return userData;
    }

    const credential = await signInWithEmailAndPassword(auth, email, password);
    const token = await credential.user.getIdToken();
    await fetchProfile(token);
    return user;
  };

  const logout = async () => {
    if (isConfigured) await signOut(auth);
    setUser(null);
    setAuthToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}