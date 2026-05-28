// =============================================
// SERVEIS DE BASE DE DADES (FIRESTORE)
// =============================================
// Funcions per gestionar les cites a Firestore
// Estructura de la BBDD:
//   /appointments/{appointmentId}
//     - userId: string (ID de l'usuari)
//     - userEmail: string (correu de Gmail)
//     - userName: string (nom de l'usuari)
//     - userPhoto: string (URL foto de perfil)
//     - service: string (servei escollit)
//     - barber: string (barber escollit)
//     - date: string (data en format YYYY-MM-DD)
//     - time: string (hora en format HH:MM)
//     - status: string ('pending' | 'confirmed' | 'cancelled')
//     - notes: string (notes opcionals)
//     - createdAt: timestamp

import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { db } from "../firebase";

const APPOINTMENTS_COLLECTION = "appointments";

// ---- CREAR UNA CITA ----
export async function createAppointment(appointmentData) {
  try {
    const docRef = await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
      ...appointmentData,
      status: "pending",
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creant la cita:", error);
    throw error;
  }
}

// ---- OBTENIR CITES D'UN USUARI ----
export async function getUserAppointments(userId) {
  try {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error obtenint les cites:", error);
    throw error;
  }
}

// ---- OBTENIR TOTES LES CITES (per a l'admin) ----
export async function getAllAppointments() {
  try {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error obtenint totes les cites:", error);
    throw error;
  }
}

// ---- OBTENIR HORES OCUPADES PER UN DIA I BARBER ----
export async function getOccupiedSlots(date, barber) {
  try {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where("date", "==", date),
      where("barber", "==", barber),
      where("status", "!=", "cancelled")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data().time);
  } catch (error) {
    console.error("Error obtenint hores ocupades:", error);
    return [];
  }
}

// ---- ACTUALITZAR ESTAT D'UNA CITA ----
export async function updateAppointmentStatus(appointmentId, status) {
  try {
    const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, appointmentId);
    await updateDoc(appointmentRef, { status });
  } catch (error) {
    console.error("Error actualitzant la cita:", error);
    throw error;
  }
}

// ---- CANCEL·LAR UNA CITA ----
export async function cancelAppointment(appointmentId) {
  return updateAppointmentStatus(appointmentId, "cancelled");
}

// ---- ELIMINAR UNA CITA ----
export async function deleteAppointment(appointmentId) {
  try {
    await deleteDoc(doc(db, APPOINTMENTS_COLLECTION, appointmentId));
  } catch (error) {
    console.error("Error eliminant la cita:", error);
    throw error;
  }
}
