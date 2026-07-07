"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import styles from "./adminLayout.module.css";

export default function AdminLayout({ children }) {
  const { user, isInitialized, triggerLogin } = useAuth();

  // Wait until AuthContext is loaded from localStorage
  if (!isInitialized) {
    return (
      <div className="container" style={{ padding: "8rem 0", textAlign: "center" }}>
        <p>Verifying admin security keys...</p>
      </div>
    );
  }

  // Intercept access if user is not logged in or is not an administrator
  if (!user || user.role !== "admin") {
    return (
      <div className={`container ${styles.container}`}>
        <div className={`glass ${styles.deniedCard}`}>
          <div className={styles.lockIcon}>
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          
          <h2 className={styles.title}>Access Denied</h2>
          
          <p className={styles.message}>
            You require administrator credentials to access the Writer Studio dashboard. Please sign in with an admin account or return to the main feed.
          </p>
          
          <div className={styles.actions}>
            <Link href="/" className="btn-secondary">
              Return Home
            </Link>
            <button onClick={() => triggerLogin(null, true)} className="btn-primary">
              Log In as Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grant access
  return <>{children}</>;
}
