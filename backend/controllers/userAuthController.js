import { db } from "../config/firebaseAdmin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendRegistrationAdminAlert, sendOTPEmail } from "../utils/emailUtils.js";

// In-memory store for OTPs (to avoid storing in Firestore)
// Structure: { email: { code, expires } }
const otpStore = new Map();

const USER_COLLECTION = "users";
const JWT_SECRET = process.env.JWT_SECRET || "user_jwt_secret_key";

// Register User with Hashed Password
export const registerUser = async (req, res) => {
  const { email, password, name, phone } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: "Required fields missing" });
  }

  try {
    const userSnap = await db.collection(USER_COLLECTION).where("email", "==", email).get();
    if (!userSnap.empty) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      name,
      email: email.toLowerCase(),
      phone: phone || "",
      hashedPassword,
      role: "user",
      createdAt: new Date(),
      status: "active"
    };

    const docRef = await db.collection(USER_COLLECTION).add(newUser);

    // Notify Admin of new registration
    sendRegistrationAdminAlert(newUser).catch(err => console.error("Admin Registration Notify Error:", err));
    
    return res.status(201).json({ 
      message: "User registered successfully", 
      userId: docRef.id 
    });
  } catch (err) {
    console.error("User registration error:", err);
    return res.status(500).json({ error: err.message });
  }
};

// Login User
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const userSnap = await db.collection(USER_COLLECTION).where("email", "==", email).get();
    if (userSnap.empty) {
      return res.status(404).json({ error: "User not found" });
    }

    const userDoc = userSnap.docs[0];
    const userData = userDoc.data();

    const isMatch = await bcrypt.compare(password, userData.hashedPassword);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { uid: userDoc.id, email: userData.email, role: "user" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ 
      token, 
      user: { id: userDoc.id, name: userData.name, email: userData.email } 
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Request OTP for Password Reset
export const requestOTP = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });

  try {
    const emailLower = email.toLowerCase().trim();
    const userSnap = await db.collection(USER_COLLECTION).where("email", "==", emailLower).get();
    
    // We still send the OTP result success even if user not found to prevent email enumeration,
    // but here I'll check first for better user experience as it's a small app.
    if (userSnap.empty) {
      return res.status(404).json({ error: "No account found with this email" });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(emailLower, { otp, expires });
    console.log(`[AUTH] OTP for ${emailLower}: ${otp}`);

    await sendOTPEmail(emailLower, otp);

    return res.json({ success: true, message: "Verification code sent to your email" });
  } catch (err) {
    console.error("requestOTP error:", err);
    return res.status(500).json({ error: "Failed to send OTP code" });
  }
};

// Verify OTP (Optional intermediate step)
export const verifyOTP = async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: "Email and code required" });

  const emailLower = email.toLowerCase().trim();
  const codeTrimmed = code.toString().trim();
  const storedData = otpStore.get(emailLower);

  console.log(`[AUTH] Verifying code for ${emailLower}. Stored: ${storedData?.otp}, Provided: ${codeTrimmed}`);

  if (!storedData) {
    return res.status(400).json({ error: "No code requested for this email" });
  }
  
  if (Date.now() > storedData.expires) {
    otpStore.delete(emailLower);
    return res.status(400).json({ error: "Code has expired" });
  }
  
  if (storedData.otp !== codeTrimmed) {
    return res.status(400).json({ error: "Incorrect verification code" });
  }
  
  return res.json({ success: true, message: "Code verified successfully" });
};

// Reset Password with OTP Verification
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  
  // Safe logging of incoming request
  console.log(`[AUTH] reset-password request received for email: ${email}, OTP length: ${otp?.length}, Pass provided: ${!!newPassword}`);
  
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "Email, Verification Code, and new password are required" });
  }

  try {
    const emailLower = email.toLowerCase().trim();
    const otpTrimmed = otp.toString().trim();
    const storedData = otpStore.get(emailLower);

    console.log(`[AUTH] Resetting password for ${emailLower}. Stored OTP: ${storedData?.otp}, Provided OTP: ${otpTrimmed}`);

    if (!storedData) {
      return res.status(400).json({ error: "No Verification Code requested for this email" });
    }

    if (Date.now() > storedData.expires) {
      otpStore.delete(emailLower);
      return res.status(400).json({ error: "Verification Code has expired" });
    }

    if (storedData.otp !== otpTrimmed) {
      return res.status(400).json({ error: "Invalid Verification Code" });
    }

    const userSnap = await db.collection(USER_COLLECTION).where("email", "==", emailLower).get();
    if (userSnap.empty) return res.status(404).json({ error: "User account not found" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const userDocId = userSnap.docs[0].id;

    await db.collection(USER_COLLECTION).doc(userDocId).update({
      hashedPassword: hashedPassword,
      updatedAt: new Date()
    });

    // Clear OTP after successful reset
    otpStore.delete(emailLower);

    return res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
