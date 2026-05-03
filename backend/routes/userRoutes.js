import express from "express";
import { db } from "../config/firebaseAdmin.js";
import nodemailer from "nodemailer";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";
import * as userAuthController from "../controllers/userAuthController.js";

const router = express.Router();

// ===== IN-MEMORY OTP STORE =====
// Bypassing Firebase Database for OTPs to prevent unneeded db writes 
// and eliminate connectivity failure risks.
const otpCache = new Map();

let cachedCount = null;
let cacheExpiry = 0; 

async function refreshUserCount() {
  // perform the expensive aggregation only when we really need to
  const countQuery = db.collection("users").count();
  const snapshot = await countQuery.get();
  const count = snapshot.data().count;

  cachedCount = count;
  cacheExpiry = Date.now() + 60 * 1000; 

  return count;
}

router.get("/count", async (req, res) => {
  try {
    const now = Date.now();
    if (cachedCount !== null && now < cacheExpiry) {
      // send cached value without hitting Firestore
      return res.json({ count: cachedCount, cached: true });
    }

    // refresh the count
    const count = await refreshUserCount();
    res.json({ count, cached: false });
  } catch (error) {
    return handleFirestoreError(error, res);
  }
});

// ===== MANUALLY ADJUST USER COUNT =====

router.post("/count/adjust", async (req, res) => {
  const { delta } = req.body;
  if (typeof delta !== "number") {
    return res.status(400).json({ error: "delta (number) required" });
  }

  try {
    cachedCount = (cachedCount || 0) + delta;
    cacheExpiry = Date.now() + 60 * 1000;
    res.json({ count: cachedCount });
  } catch (e) {
    console.error("adjust user count failed:", e);
    res.status(500).json({ error: e.message });
  }
});

// GET ALL USERS
router.get("/", async (req, res) => {
  try {
    let query = db.collection("users").orderBy("email");

    const snapshot = await query.get();
    const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(users);
  } catch (error) {
    return handleFirestoreError(error, res);
  }
});

// ===== OTP ENDPOINTS =====
router.post("/send-otp", userAuthController.requestOTP);
router.post("/verify-otp", userAuthController.verifyOTP);
router.post("/reset-password", userAuthController.resetPassword);

// ===== AUTH ENDPOINTS (HASHED) =====
router.post("/register", userAuthController.registerUser);
router.post("/login", userAuthController.loginUser);

export default router;