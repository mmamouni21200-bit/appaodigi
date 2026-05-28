// =============================================
// COMPONENT PRINCIPAL DE L'APLICACIÓ
// =============================================
// Configura el sistema de rutes de l'aplicació

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import NewAppointment from "./pages/NewAppointment.jsx";

export default function App() {
  return (
    <Router>
      {/* Proveïdor d'autenticació: envolta tota l'app */}
      <AuthProvider>
        <Routes>
          {/* Pàgina pública: inici de sessió */}
          <Route path="/" element={<Login />} />

          {/* Pàgines protegides: necessiten autenticació */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/nova-cita"
            element={
              <PrivateRoute>
                <NewAppointment />
              </PrivateRoute>
            }
          />

          {/* Redirecció per a rutes inexistents */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
