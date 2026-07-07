"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import styles from "./Header.module.css";

export default function Header() {
  const pathname = usePathname();
  const { user, triggerLogin, logoutUser } = useAuth();
  const [theme, setTheme] = useState("dark"); // Default to dark
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    // Read theme from localStorage or document attribute on mount
    const savedTheme = localStorage.getItem("theme") || 
      (document.documentElement.getAttribute("data-theme")) || 
      "dark";
    setTheme(savedTheme);
  }, []);

  // Handle clicking outside of dropdown to close it
  useEffect(() => {
    if (!dropdownOpen) return;
    
    const handleOutsideClick = (e) => {
      const userMenuEl = document.getElementById("user-profile-menu");
      if (userMenuEl && !userMenuEl.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [dropdownOpen]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  const isActive = (path) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className={styles.header}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo} onClick={() => setDropdownOpen(false)}>
          <span>IndianEdtech</span>
          <span className={styles.logoDot}></span>
        </Link>

        <nav>
          <ul className={styles.navList}>
            <li>
              <Link 
                href="/" 
                className={`${styles.navLink} ${isActive("/") ? styles.navLinkActive : ""}`}
              >
                Feed
              </Link>
            </li>
            {user && user.role === "admin" && (
              <li>
                <Link 
                  href="/admin" 
                  className={`${styles.navLink} ${isActive("/admin") ? styles.navLinkActive : ""}`}
                >
                  Dashboard
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className={styles.actions}>
          <button 
            className={styles.themeToggle} 
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? (
              // Sun Icon
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            ) : (
              // Moon Icon
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            )}
          </button>

          {user ? (
            /* User Profile & Actions Dropdown */
            <div 
              id="user-profile-menu"
              className={styles.userMenu}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={user.avatar} 
                alt={user.name} 
                className={styles.avatar} 
                onClick={(e) => {
                  e.stopPropagation();
                  setDropdownOpen(!dropdownOpen);
                }}
              />
              
              {dropdownOpen && (
                <div className={`glass ${styles.dropdown}`}>
                  <div className={styles.userInfo}>
                    <span className={styles.userName}>{user.name}</span>
                    <span className={styles.userEmail}>{user.email}</span>
                  </div>

                  {user.role === "admin" && (
                    <>
                      <Link 
                        href="/admin" 
                        className={styles.dropdownItem}
                        onClick={() => setDropdownOpen(false)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                        <span>Admin Dashboard</span>
                      </Link>
                      <Link 
                        href="/admin/new" 
                        className={styles.dropdownItem}
                        onClick={() => setDropdownOpen(false)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                        <span>Write Post</span>
                      </Link>
                    </>
                  )}
                  
                  <button 
                    onClick={() => {
                      logoutUser();
                      setDropdownOpen(false);
                    }} 
                    className={`${styles.dropdownItem} ${styles.signOutBtn}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Sign In Button trigger */
            <button 
              onClick={() => triggerLogin()} 
              className="btn-primary" 
              style={{ padding: "0.55rem 1.25rem", borderRadius: "10px", fontSize: "0.9rem" }}
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
