import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, functions } from '../firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔧 Setting up auth state listener');
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('🔐 Auth state changed:', user ? `User: ${user.email}` : 'No user');
      setCurrentUser(user);
      
      if (user) {
        try {
          console.log('📞 Fetching user profile from Cloud Function...');
          console.log('🆔 User UID:', user.uid);
          // Get user profile from MongoDB via Cloud Function
          const getUserProfile = httpsCallable(functions, 'getUserProfile');
          const result = await getUserProfile();
          console.log('✅ User profile fetched:', result.data.user);
          setUserProfile(result.data.user);
        } catch (error) {
          console.error('❌ Error fetching user profile:', error);
          console.error('Error code:', error.code);
          console.error('Error message:', error.message);
          setUserProfile(null);
        }
      } else {
        console.log('🚫 No user, clearing profile');
        setUserProfile(null);
      }
      
      setLoading(false);
      console.log('✅ Auth loading complete');
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    console.log('🔑 AuthContext: Attempting login with email:', email);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ AuthContext: Firebase Auth successful');
      return result;
    } catch (error) {
      console.error('❌ AuthContext: Firebase Auth failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    setUserProfile(null);
    return signOut(auth);
  };

  const value = {
    currentUser,
    userProfile,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
