// =============================================
// PÀGINA DE NOVA CITA (FORMULARI EN PASSOS)
// =============================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { createAppointment, getOccupiedSlots } from "../utils/appointmentService";
import { SERVICES, BARBERS } from "../utils/constants";
import { generateTimeSlots, getNextAvailableDays, formatDateCatalan } from "../utils/helpers";
import styles from "./NewAppointment.module.css";

// Passos del formulari
const STEPS = ["Servei", "Barber", "Data", "Hora", "Confirmar"];

export default function NewAppointment() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Estat del formulari
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [notes, setNotes] = useState("");

  // Estat de UI
  const [availableDays, setAvailableDays] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Generem els dies disponibles
  useEffect(() => {
    setAvailableDays(getNextAvailableDays(30));
  }, []);

  // Quan canvia la data o el barber, carreguem les hores disponibles
  useEffect(() => {
    if (selectedDate && selectedBarber) {
      loadTimeSlots();
    }
  }, [selectedDate, selectedBarber]);

  async function loadTimeSlots() {
    try {
      setLoadingSlots(true);
      setSelectedTime(null);
      const service = SERVICES.find((s) => s.id === selectedService);
      const occupied = await getOccupiedSlots(selectedDate, selectedBarber);
      const slots = generateTimeSlots(occupied, service?.duration || 30);
      setTimeSlots(slots);
    } catch (error) {
      console.error("Error carregant slots:", error);
    } finally {
      setLoadingSlots(false);
    }
  }

  // Navegar entre passos
  function goNext() {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  }

  function goPrev() {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }

  // Comprovar si podem avançar
  function canGoNext() {
    switch (currentStep) {
      case 0: return selectedService !== null;
      case 1: return selectedBarber !== null;
      case 2: return selectedDate !== null;
      case 3: return selectedTime !== null;
      default: return true;
    }
  }

  // Enviar la cita
  async function handleSubmit() {
    try {
      setSubmitting(true);
      setError("");

      // Validació de seguretat: l'usuari ha d'estar autenticat
      if (!currentUser) {
        throw new Error("Has d'estar autenticat per reservar una cita");
      }

      // Creem la cita a Firestore
      await createAppointment({
        userId: currentUser.uid,           // ID de l'usuari (seguretat)
        userEmail: currentUser.email,       // Correu de Gmail
        userName: currentUser.displayName,  // Nom de l'usuari
        userPhoto: currentUser.photoURL,    // Foto de perfil
        service: selectedService,
        barber: selectedBarber,
        date: selectedDate,
        time: selectedTime,
        notes: notes.trim()
      });

      // Redirigim al dashboard amb èxit
      navigate("/dashboard", { state: { success: true } });
    } catch (err) {
      setError("No s'ha pogut crear la cita. Torna-ho a intentar.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  // Informació seleccionada
  const serviceInfo = SERVICES.find((s) => s.id === selectedService);
  const barberInfo = BARBERS.find((b) => b.id === selectedBarber);

  return (
    <div className={styles.container}>
      {/* Capçalera */}
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate("/dashboard")}>
          ← Tornar
        </button>
        <div className={styles.headerTitle}>
          <span>💈</span>
          <span>Nova Cita</span>
        </div>
      </header>

      {/* Indicador de passos */}
      <div className={styles.stepperWrapper}>
        <div className={styles.stepper}>
          {STEPS.map((step, index) => (
            <div key={step} className={styles.stepItem}>
              <div
                className={`${styles.stepCircle} ${
                  index < currentStep
                    ? styles.stepDone
                    : index === currentStep
                    ? styles.stepActive
                    : ""
                }`}
              >
                {index < currentStep ? "✓" : index + 1}
              </div>
              <span className={`${styles.stepLabel} ${index === currentStep ? styles.stepLabelActive : ""}`}>
                {step}
              </span>
              {index < STEPS.length - 1 && (
                <div className={`${styles.stepLine} ${index < currentStep ? styles.stepLineDone : ""}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <main className={styles.main}>
        {/* ── PAS 0: Tria el servei ── */}
        {currentStep === 0 && (
          <section className={styles.step}>
            <h2>Quin servei vols?</h2>
            <div className={styles.servicesGrid}>
              {SERVICES.map((service) => (
                <button
                  key={service.id}
                  className={`${styles.serviceCard} ${selectedService === service.id ? styles.selected : ""}`}
                  onClick={() => setSelectedService(service.id)}
                >
                  <span className={styles.serviceIcon}>{service.icon}</span>
                  <span className={styles.serviceName}>{service.name}</span>
                  <span className={styles.servicePrice}>{service.price}€</span>
                  <span className={styles.serviceDuration}>{service.duration} min</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── PAS 1: Tria el barber ── */}
        {currentStep === 1 && (
          <section className={styles.step}>
            <h2>Qui serà el teu barber?</h2>
            <div className={styles.barbersGrid}>
              {BARBERS.map((barber) => (
                <button
                  key={barber.id}
                  className={`${styles.barberCard} ${selectedBarber === barber.id ? styles.selected : ""}`}
                  onClick={() => setSelectedBarber(barber.id)}
                >
                  <span className={styles.barberAvatar}>{barber.avatar}</span>
                  <span className={styles.barberName}>{barber.name}</span>
                  <span className={styles.barberSpecialty}>{barber.specialty}</span>
                  <span className={styles.barberRating}>⭐ {barber.rating}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── PAS 2: Tria la data ── */}
        {currentStep === 2 && (
          <section className={styles.step}>
            <h2>Quina data t'és millor?</h2>
            <div className={styles.daysGrid}>
              {availableDays.map((day) => {
                const date = new Date(day + "T12:00:00");
                const dayName = date.toLocaleDateString("ca-ES", { weekday: "short" });
                const dayNum = date.getDate();
                const month = date.toLocaleDateString("ca-ES", { month: "short" });
                return (
                  <button
                    key={day}
                    className={`${styles.dayCard} ${selectedDate === day ? styles.selected : ""}`}
                    onClick={() => setSelectedDate(day)}
                  >
                    <span className={styles.dayName}>{dayName}</span>
                    <span className={styles.dayNum}>{dayNum}</span>
                    <span className={styles.dayMonth}>{month}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ── PAS 3: Tria l'hora ── */}
        {currentStep === 3 && (
          <section className={styles.step}>
            <h2>Quina hora preferixes?</h2>
            {loadingSlots ? (
              <div className={styles.loadingSlots}>
                <div className={styles.spinner}></div>
                <p>Carregant disponibilitat...</p>
              </div>
            ) : (
              <div className={styles.timeSlotsGrid}>
                {timeSlots.map((slot) => (
                  <button
                    key={slot.time}
                    className={`${styles.timeSlot} ${
                      !slot.available ? styles.timeSlotOccupied : ""
                    } ${selectedTime === slot.time ? styles.selected : ""}`}
                    onClick={() => slot.available && setSelectedTime(slot.time)}
                    disabled={!slot.available}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
            <p className={styles.slotsLegend}>
              <span className={styles.legendAvailable}></span> Disponible
              <span className={styles.legendOccupied}></span> Ocupada
            </p>
          </section>
        )}

        {/* ── PAS 4: Confirmació ── */}
        {currentStep === 4 && (
          <section className={styles.step}>
            <h2>Confirma la teva cita</h2>

            <div className={styles.summaryCard}>
              {/* Info de l'usuari */}
              <div className={styles.summaryRow}>
                <img src={currentUser.photoURL} alt="" className={styles.summaryAvatar} />
                <div>
                  <div className={styles.summaryName}>{currentUser.displayName}</div>
                  <div className={styles.summaryEmail}>{currentUser.email}</div>
                </div>
              </div>

              <div className={styles.divider}></div>

              {/* Detalls de la cita */}
              <div className={styles.summaryDetails}>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Servei</span>
                  <span className={styles.summaryValue}>
                    {serviceInfo?.icon} {serviceInfo?.name} — {serviceInfo?.price}€
                  </span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Barber</span>
                  <span className={styles.summaryValue}>
                    {barberInfo?.avatar} {barberInfo?.name}
                  </span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Data</span>
                  <span className={styles.summaryValue}>
                    📅 {formatDateCatalan(selectedDate)}
                  </span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Hora</span>
                  <span className={styles.summaryValue}>🕐 {selectedTime}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Durada</span>
                  <span className={styles.summaryValue}>⏱ {serviceInfo?.duration} minuts</span>
                </div>
              </div>

              <div className={styles.divider}></div>

              {/* Notes opcionals */}
              <div className={styles.notesSection}>
                <label className={styles.notesLabel}>Notes addicionals (opcional)</label>
                <textarea
                  className={styles.notesInput}
                  placeholder="Ex: Prefereixo el tall curt als costats..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  maxLength={200}
                />
                <span className={styles.notesCount}>{notes.length}/200</span>
              </div>
            </div>

            {error && <div className={styles.errorMsg}>{error}</div>}
          </section>
        )}

        {/* Botons de navegació */}
        <div className={styles.navigation}>
          {currentStep > 0 && (
            <button className={styles.prevBtn} onClick={goPrev}>
              ← Anterior
            </button>
          )}

          {currentStep < STEPS.length - 1 ? (
            <button
              className={styles.nextBtn}
              onClick={goNext}
              disabled={!canGoNext()}
            >
              Següent →
            </button>
          ) : (
            <button
              className={styles.submitBtn}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <><span className={styles.btnSpinner}></span> Reservant...</>
              ) : (
                "✅ Confirmar cita"
              )}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
