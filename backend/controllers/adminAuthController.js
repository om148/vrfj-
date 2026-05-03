import { db } from "../config/firebaseAdmin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const ADMIN_COLLECTION = "admins";
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

// POST /api/admin/login
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });
  try {
    const adminSnap = await db.collection(ADMIN_COLLECTION).where("email", "==", email).get();
    if (adminSnap.empty) return res.status(404).json({ error: "Admin not found" });
    const adminDoc = adminSnap.docs[0];
    const adminData = adminDoc.data();
    if (!adminData.isActive) return res.status(403).json({ error: "Admin not active" });
    const match = await bcrypt.compare(password, adminData.hashedPassword);
    if (!match) return res.status(401).json({ error: "Invalid password" });
    // Generate JWT
    const token = jwt.sign({ adminId: adminDoc.id, email: adminData.email, name: adminData.name }, JWT_SECRET, { expiresIn: "2h" });
    return res.json({ token, admin: { id: adminDoc.id, email: adminData.email, name: adminData.name } });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/admin/register
export const register = async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: "All fields required" });
  try {
    const adminSnap = await db.collection(ADMIN_COLLECTION).where("email", "==", email).get();
    if (!adminSnap.empty) return res.status(409).json({ error: "Admin already exists" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = {
      email,
      name,
      hashedPassword,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const docRef = await db.collection(ADMIN_COLLECTION).add(newAdmin);
    return res.status(201).json({ id: docRef.id, ...newAdmin });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/admin/logout (dummy, for frontend session clearing)
export const logout = async (req, res) => {
  // For stateless JWT, logout is handled client-side (token removal)
  return res.json({ success: true });
};

// POST /api/admin/verify
export const verify = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const adminDoc = await db.collection(ADMIN_COLLECTION).doc(decoded.adminId).get();
    if (!adminDoc.exists) return res.status(404).json({ error: "Admin not found" });
    const adminData = adminDoc.data();
    return res.json({ admin: { id: adminDoc.id, email: adminData.email, name: adminData.name } });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
