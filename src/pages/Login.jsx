// =============================================
// PÀGINA D'INICI DE SESSIÓ
// =============================================

import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";

export default function Login() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Gestiona l'inici de sessió amb Google
  async function handleGoogleLogin() {
    try {
      setLoading(true);
      setError("");
      await loginWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      setError("No s'ha pogut iniciar sessió. Torna-ho a intentar.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      {/* Decoració de fons */}
      <div className={styles.bgDecor}>
        <div className={styles.circle1}></div>
        <div className={styles.circle2}></div>
        <div className={styles.stripe}></div>
      </div>

      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logoSection}>
          <div className={styles.poleIcon}>💈</div>
          <h1 className={styles.brandName}>BarberPro</h1>
          <p className={styles.tagline}>El teu barber de confiança</p>
        </div>

        {/* Informació */}
        <div className={styles.info}>
          <h2>Reserva la teva cita</h2>
          <p>
            Inicia sessió amb el teu compte de Google per gestionar
            les teves cites fàcilment.
          </p>
        </div>

        {/* Botó d'accés */}
        {error && <div className={styles.errorMsg}>{error}</div>}

        <button
          className={styles.googleBtn}
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          {loading ? (
            <span className={styles.spinner}></span>
          ) : (
            <>
              <svg className={styles.googleIcon} viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continua amb Google
            </>
          )}
        </button>

        {/* Característiques */}
        <div className={styles.features}>
          <div className={styles.feature}>
            <span>✅</span>
            <span>Reserva en 2 minuts</span>
          </div>
          <div className={styles.feature}>
            <span>🔔</span>
            <span>Gestiona les teves cites</span>
          </div>
          <div className={styles.feature}>
            <span>💈</span>
            <span>Tria el teu barber</span>
          </div>
        </div>
      </div>
    </div>
  );
}
