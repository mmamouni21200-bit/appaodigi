// =============================================
// CONTEXT D'AUTENTICACIÓ
// =============================================
// Gestiona l'estat d'autenticació de l'usuari
// i proporciona funcions per iniciar/tancar sessió

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";

// Creem el context
const AuthContext = createContext();

// Hook personalitzat per accedir al context
export function useAuth() {
  return useContext(AuthContext);
}

// Proveïdor del context d'autenticació
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Iniciar sessió amb Google
  async function loginWithGoogle() {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      console.error("Error en l'autenticació:", error);
      throw error;
    }
  }

  // Tancar sessió
  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error en tancar sessió:", error);
      throw error;
    }
  }

  // Escoltem els canvis d'estat d'autenticació
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    // Netegem el listener quan el component es desmunta
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loginWithGoogle,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
