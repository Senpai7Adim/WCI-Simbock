import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { getApiBaseUrl } from './utils/api';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAdmin: false,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          // Check if user exists in db, if not create
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);

          let role = currentUser.email === 'ifoumiguel@gmail.com' ? 'admin' : 'user';
          if (userSnap.exists()) {
            role = userSnap.data().role;
          } else {
            await setDoc(userRef, {
              email: currentUser.email,
              role: role,
              createdAt: new Date().toISOString()
            });
            // Send welcome email to brand new users only
            try {
              const API_URL = getApiBaseUrl();
              await fetch(`${API_URL}/api/send-welcome`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: currentUser.email,
                  displayName: currentUser.displayName || currentUser.email?.split('@')[0],
                }),
              });
            } catch (err) {
              console.error('Failed to send welcome email:', err);
            }
          }
          setIsAdmin(role === 'admin');
        } catch (err) {
          console.error('Error loading user profile from Firestore:', err);
          setIsAdmin(currentUser.email === 'ifoumiguel@gmail.com');
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        console.log('Sign in cancelled by user');
      } else {
        console.error('Error signing in', error);
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
