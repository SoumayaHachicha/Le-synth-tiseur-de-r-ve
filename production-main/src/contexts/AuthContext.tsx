import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from '../config/firebase';

interface AuthContextType {
  currentUser: User | null;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function signup(email: string, password: string, displayName: string) {
    try {
      console.log(' Tentative d\'inscription avec Firebase...');
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName });
      console.log(' Inscription réussie:', result.user.email);
    } catch (error: any) {
      console.error(' Erreur Firebase:', error.code, error.message);
      
      // Gestion spécifique des erreurs Firebase
      if (error.code === 'auth/configuration-not-found') {
        throw new Error('Configuration Firebase non trouvée. Veuillez activer l\'authentification dans Firebase Console.');
      } else if (error.code === 'auth/email-already-in-use') {
        throw new Error('Cet email est déjà utilisé');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Le mot de passe est trop faible (minimum 6 caractères)');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Format d\'email invalide');
      } else {
        throw new Error(`Erreur d'inscription: ${error.message}`);
      }
    }
  }

  async function login(email: string, password: string) {
    try {
      console.log(' Tentative de connexion avec Firebase...');
      await signInWithEmailAndPassword(auth, email, password);
      console.log(' Connexion réussie');
    } catch (error: any) {
      console.error(' Erreur Firebase:', error.code, error.message);
      
      // Gestion spécifique des erreurs Firebase
      if (error.code === 'auth/configuration-not-found') {
        throw new Error('Configuration Firebase non trouvée. Veuillez activer l\'authentification dans Firebase Console.');
      } else if (error.code === 'auth/user-not-found') {
        throw new Error('Aucun compte trouvé avec cet email');
      } else if (error.code === 'auth/wrong-password') {
        throw new Error('Mot de passe incorrect');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Format d\'email invalide');
      } else {
        throw new Error(`Erreur de connexion: ${error.message}`);
      }
    }
  }

  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  }

  async function resetPassword(email: string) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw error;
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
    resetPassword,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
} 