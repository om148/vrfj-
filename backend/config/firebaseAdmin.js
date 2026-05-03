// backend/config/firebaseAdmin.js
import admin from "firebase-admin";
import { readFileSync } from "node:fs";
import path from "node:path";

const serviceAccountPath = path.resolve("./config/serviceAccountKey.json");
const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "vrjewelley.firebasestorage.app",
});

export const db = admin.firestore();
export const bucket = admin.storage().bucket();
export default admin;

