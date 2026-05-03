
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyByOI0zYuPgxP5661ziLLlMP8dps38zEng",
  authDomain: "vrjewelley.firebaseapp.com",
  projectId: "vrjewelley",
  storageBucket: "vrjewelley.firebasestorage.app",
  messagingSenderId: "1096916224729",
  appId: "1:1096916224729:web:ce871674fa76dfd999ccc8",
  measurementId: "G-PTSBZB6BBW"
};


const app = initializeApp(firebaseConfig);


export const db = getFirestore(app); 
export const auth = getAuth(app);    
