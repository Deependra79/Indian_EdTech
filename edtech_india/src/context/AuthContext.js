"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, login, logout } from "@/services/db";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isAdminFlow, setIsAdminFlow] = useState(false);
  const [authCallback, setAuthCallback] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Read session on mount
    const savedUser = getCurrentUser();
    setUser(savedUser);
    setIsInitialized(true);
  }, []);

  const loginUser = (provider, role = "user", username = "", password = "") => {
    const newUser = login(provider, role, username, password);
    if (newUser) {
      setUser(newUser);
      setShowAuthModal(false);
      setIsAdminFlow(false);
      
      // Execute callback if present
      if (authCallback && typeof authCallback === "function") {
        authCallback(newUser);
        setAuthCallback(null);
      }
      return newUser;
    }
    return null;
  };

  const logoutUser = () => {
    logout();
    setUser(null);
  };

  const triggerLogin = (callback = null, isAdmin = false) => {
    if (callback) {
      setAuthCallback(() => callback);
    } else {
      setAuthCallback(null);
    }
    setIsAdminFlow(isAdmin);
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
    setAuthCallback(null);
    setIsAdminFlow(false);
  };

  const value = {
    user,
    isInitialized,
    showAuthModal,
    isAdminFlow,
    loginUser,
    logoutUser,
    triggerLogin,
    closeAuthModal
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
