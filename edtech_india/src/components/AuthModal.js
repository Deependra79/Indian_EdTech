"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import styles from "./AuthModal.module.css";

export default function AuthModal() {
  const { showAuthModal, isAdminFlow, loginUser, closeAuthModal } = useAuth();
  
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Adjust local states when modal visibility or flow changes
  useEffect(() => {
    if (!showAuthModal) {
      setShowAdminForm(false);
      setUsername("");
      setPassword("");
      setErrorMsg("");
    } else if (isAdminFlow) {
      setShowAdminForm(true);
    }
  }, [showAuthModal, isAdminFlow]);

  if (!showAuthModal) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      closeAuthModal();
    }
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    
    const user = loginUser("system", "admin", username.trim(), password);
    if (!user) {
      setErrorMsg("Invalid username or password.");
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={`glass ${styles.modal}`}>
        <button className={styles.closeBtn} onClick={closeAuthModal} aria-label="Close modal">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
        </button>

        {showAdminForm ? (
          /* Admin Credentials Input Form */
          <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className={styles.header}>
              <h2 className={styles.title}>Admin Portal</h2>
              <p className={styles.subtitle}>Enter administrator username and password to proceed.</p>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--text-secondary)" }}>Username</label>
              <input 
                type="text" 
                placeholder="Admin username" 
                className="input-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--text-secondary)" }}>Password</label>
              <input 
                type="password" 
                placeholder="Admin password" 
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {errorMsg && (
              <p style={{ color: "#ef4444", fontSize: "0.85rem", fontWeight: "600", textAlign: "center" }}>
                {errorMsg}
              </p>
            )}

            <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
              <button 
                type="button" 
                onClick={() => {
                  if (isAdminFlow) {
                    closeAuthModal();
                  } else {
                    setShowAdminForm(false);
                    setErrorMsg("");
                  }
                }} 
                className="btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                Log In
              </button>
            </div>
          </form>
        ) : (
          /* Main reader login (Google / Apple only) */
          <>
            <div className={styles.header}>
              <h2 className={styles.title}>Join IndianEdtech</h2>
              <p className={styles.subtitle}>
                Sign in to unlock interactive liking, discussions, and writing features.
              </p>
            </div>

            <div className={styles.btnList}>
              {/* Google Login */}
              <button 
                onClick={() => loginUser("google", "user")} 
                className={`${styles.authBtn} ${styles.googleBtn}`}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Apple Login */}
              <button 
                onClick={() => loginUser("apple", "user")} 
                className={`${styles.authBtn} ${styles.appleBtn}`}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.21.67-2.93 1.49-.62.69-1.16 1.84-1.01 2.96 1.12.09 2.27-.56 2.95-1.39z" />
                </svg>
                <span>Continue with Apple</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
