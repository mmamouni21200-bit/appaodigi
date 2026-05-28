// =============================================
// COMPONENT DE RUTA PROTEGIDA
// =============================================
// Redirigeix a l'inici de sessió si l'usuari
// no està autenticat (mesura de seguretat)

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function PrivateRoute({ children }) {
  const { currentUser } = useAuth();

  // Si no hi ha usuari autenticat, redirigim a la pàgina de login
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  // Si hi ha usuari, mostrem el contingut
  return children;
}
