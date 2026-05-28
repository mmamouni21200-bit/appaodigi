// =============================================
// UTILITATS DE TEMPS I DATES
// =============================================

import { WORKING_HOURS, SLOT_INTERVAL, CLOSED_DAYS } from "./constants";
import { format, addMinutes, parseISO, isToday, isBefore, addDays } from "date-fns";
import { ca } from "date-fns/locale";

// Genera tots els slots horaris disponibles per a un dia
export function generateTimeSlots(occupiedSlots = [], duration = 30) {
  const slots = [];
  const { start, end, lunchStart, lunchEnd } = WORKING_HOURS;

  let currentHour = start;
  let currentMinute = 0;

  while (
    currentHour < end ||
    (currentHour === end && currentMinute === 0)
  ) {
    // Saltem les hores de dinar
    if (
      currentHour >= lunchStart &&
      currentHour < lunchEnd
    ) {
      currentHour = lunchEnd;
      currentMinute = 0;
      continue;
    }

    const timeString = `${String(currentHour).padStart(2, "0")}:${String(currentMinute).padStart(2, "0")}`;
    const isOccupied = occupiedSlots.includes(timeString);

    // Comprovem que hi ha prou temps per al servei
    const endMinutes = currentHour * 60 + currentMinute + duration;
    const endHour = Math.floor(endMinutes / 60);
    const endMin = endMinutes % 60;
    const fitsBeforeLunch = !(currentHour < lunchStart && endHour > lunchStart);
    const fitsBeforeClose = endHour < end || (endHour === end && endMin === 0);

    if (fitsBeforeLunch && fitsBeforeClose) {
      slots.push({
        time: timeString,
        available: !isOccupied
      });
    }

    // Avancem al següent slot
    currentMinute += SLOT_INTERVAL;
    if (currentMinute >= 60) {
      currentHour++;
      currentMinute = 0;
    }
  }

  return slots;
}

// Comprova si un dia és vàlid per a una cita
export function isValidDay(date) {
  const dayOfWeek = new Date(date).getDay();
  return !CLOSED_DAYS.includes(dayOfWeek);
}

// Formata la data en català
export function formatDateCatalan(dateString) {
  try {
    const date = parseISO(dateString);
    return format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ca });
  } catch {
    return dateString;
  }
}

// Retorna els propers N dies disponibles
export function getNextAvailableDays(count = 30) {
  const days = [];
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  // Si ja és tard avui, comencem demà
  const now = new Date();
  if (now.getHours() >= WORKING_HOURS.end - 1) {
    current = addDays(current, 1);
  }

  while (days.length < count) {
    if (isValidDay(current)) {
      days.push(format(current, "yyyy-MM-dd"));
    }
    current = addDays(current, 1);
  }

  return days;
}

// Etiqueta d'estat en català
export function getStatusLabel(status) {
  const labels = {
    pending: "Pendent",
    confirmed: "Confirmada",
    cancelled: "Cancel·lada"
  };
  return labels[status] || status;
}

// Color per a l'estat
export function getStatusColor(status) {
  const colors = {
    pending: "#F59E0B",
    confirmed: "#10B981",
    cancelled: "#EF4444"
  };
  return colors[status] || "#6B7280";
}
