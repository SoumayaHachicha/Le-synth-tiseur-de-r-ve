import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import styles from './Header.module.css';

export default function Header() {
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erreur de déconnexion:', error);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <h1> Dream Synthesizer</h1>
        </div>
        
        {currentUser && (
          <div className={styles.userSection}>
            <div className={styles.userInfo}>
              <span className={styles.userName}>
                 {currentUser.displayName || currentUser.email}
              </span>
            </div>
            <button 
              onClick={handleLogout}
              className={styles.logoutButton}
            >
               Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  );
}  