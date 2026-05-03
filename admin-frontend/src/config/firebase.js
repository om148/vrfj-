// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
 apiKey: "AIzaSyByOI0zYuPgxP5661ziLLlMP8dps38zEng",
  authDomain: "vrjewelley.firebaseapp.com",
  projectId: "vrjewelley",
  storageBucket: "vrjewelley.firebasestorage.app",
  messagingSenderId: "1096916224729",
  appId: "1:1096916224729:web:ce871674fa76dfd999ccc8",
  measurementId: "G-PTSBZB6BBW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

//  Storage export
export const storage = getStorage(app);

// Auth & Firestore exports
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;

