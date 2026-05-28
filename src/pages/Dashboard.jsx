// =============================================
// PÀGINA PRINCIPAL (DASHBOARD)
// =============================================

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getUserAppointments, cancelAppointment } from "../utils/appointmentService";
import { formatDateCatalan, getStatusLabel, getStatusColor } from "../utils/helpers";
import { SERVICES, BARBERS } from "../utils/constants";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("upcoming"); // 'upcoming' | 'past'

  // Carreguem les cites de l'usuari
  useEffect(() => {
    loadAppointments();
  }, []);

  async function loadAppointments() {
    try {
      setLoading(true);
      const data = await getUserAppointments(currentUser.uid);
      setAppointments(data);
    } catch (error) {
      console.error("Error carregant cites:", error);
    } finally {
      setLoading(false);
    }
  }

  // Cancel·lar una cita
  async function handleCancel(appointmentId) {
    if (!window.confirm("Segur que vols cancel·lar aquesta cita?")) return;
    try {
      await cancelAppointment(appointmentId);
      await loadAppointments();
    } catch (error) {
      alert("No s'ha pogut cancel·lar la cita.");
    }
  }

  // Tancar sessió
  async function handleLogout() {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Error en tancar sessió:", error);
    }
  }

  // Filtrem les cites per tab
  const today = new Date().toISOString().split("T")[0];
  const upcomingAppointments = appointments.filter(
    (a) => a.date >= today && a.status !== "cancelled"
  );
  const pastAppointments = appointments.filter(
    (a) => a.date < today || a.status === "cancelled"
  );

  const displayedAppointments =
    activeTab === "upcoming" ? upcomingAppointments : pastAppointments;

  // Obtenim informació del servei i barber
  function getServiceInfo(serviceId) {
    return SERVICES.find((s) => s.id === serviceId) || { name: serviceId, icon: "✂️" };
  }

  function getBarberInfo(barberId) {
    return BARBERS.find((b) => b.id === barberId) || { name: barberId };
  }

  return (
    <div className={styles.container}>
      {/* Capçalera */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>💈</span>
          <span className={styles.logoText}>BarberPro</span>
        </div>
        <div className={styles.headerRight}>
          <img
            src={currentUser.photoURL}
            alt={currentUser.displayName}
            className={styles.avatar}
          />
          <span className={styles.userName}>{currentUser.displayName.split(" ")[0]}</span>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            Sortir
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {/* Benvinguda */}
        <section className={styles.welcome}>
          <div className={styles.welcomeText}>
            <h1>Hola, {currentUser.displayName.split(" ")[0]}! 👋</h1>
            <p>{currentUser.email}</p>
          </div>
          <button
            className={styles.newAppointmentBtn}
            onClick={() => navigate("/nova-cita")}
          >
            + Nova cita
          </button>
        </section>

        {/* Resum ràpid */}
        <section className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{upcomingAppointments.length}</div>
            <div className={styles.statLabel}>Cites properes</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{appointments.length}</div>
            <div className={styles.statLabel}>Total de cites</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>
              {appointments.filter((a) => a.status === "cancelled").length}
            </div>
            <div className={styles.statLabel}>Cancel·lades</div>
          </div>
        </section>

        {/* Tabs de cites */}
        <section className={styles.appointmentsSection}>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === "upcoming" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("upcoming")}
            >
              Properes ({upcomingAppointments.length})
            </button>
            <button
              className={`${styles.tab} ${activeTab === "past" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("past")}
            >
              Historial ({pastAppointments.length})
            </button>
          </div>

          {/* Llista de cites */}
          {loading ? (
            <div className={styles.loadingState}>
              <div className={styles.loadingSpinner}></div>
              <p>Carregant les teves cites...</p>
            </div>
          ) : displayedAppointments.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>📅</div>
              <h3>
                {activeTab === "upcoming"
                  ? "No tens cites properes"
                  : "No tens cites passades"}
              </h3>
              {activeTab === "upcoming" && (
                <button
                  className={styles.emptyBtn}
                  onClick={() => navigate("/nova-cita")}
                >
                  Reserva la teva primera cita
                </button>
              )}
            </div>
          ) : (
            <div className={styles.appointmentsList}>
              {displayedAppointments.map((appointment) => {
                const service = getServiceInfo(appointment.service);
                const barber = getBarberInfo(appointment.barber);
                return (
                  <div key={appointment.id} className={styles.appointmentCard}>
                    <div className={styles.appointmentIcon}>{service.icon}</div>
                    <div className={styles.appointmentInfo}>
                      <div className={styles.appointmentService}>{service.name}</div>
                      <div className={styles.appointmentDetails}>
                        <span>📅 {formatDateCatalan(appointment.date)}</span>
                        <span>🕐 {appointment.time}</span>
                        <span>👨 {barber.name}</span>
                      </div>
                      {appointment.notes && (
                        <div className={styles.appointmentNotes}>
                          💬 {appointment.notes}
                        </div>
                      )}
                    </div>
                    <div className={styles.appointmentRight}>
                      <span
                        className={styles.statusBadge}
                        style={{ background: getStatusColor(appointment.status) + "22", color: getStatusColor(appointment.status) }}
                      >
                        {getStatusLabel(appointment.status)}
                      </span>
                      {appointment.status !== "cancelled" &&
                        appointment.date >= today && (
                          <button
                            className={styles.cancelBtn}
                            onClick={() => handleCancel(appointment.id)}
                          >
                            Cancel·lar
                          </button>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
