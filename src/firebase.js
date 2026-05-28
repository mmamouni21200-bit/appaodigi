// =============================================
// CONFIGURACIÓ DE FIREBASE
// =============================================
// IMPORTANT: Substitueix aquests valors pels teus
// propis de Firebase Console (https://console.firebase.google.com)
//
// Passos per obtenir la configuració:
// 1. Ves a Firebase Console > Configuració del projecte
// 2. A "Les teves aplicacions" crea una app web
// 3. Copia els valors de firebaseConfig aquí

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";



const firebaseConfig = {
  apiKey: "AIzaSyABw3TCdPW1F0G3Dp-PKDmHwusCfSMhcgE",
  authDomain: "mohamedmamouni-f2bb5.firebaseapp.com",
  projectId: "mohamedmamouni-f2bb5",
  storageBucket: "mohamedmamouni-f2bb5.firebasestorage.app",
  messagingSenderId: "1004307635928",
  appId: "1:1004307635928:web:16bec6ccb5d9d480ee41ad"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);



// Exportem els serveis que utilitzarem
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
