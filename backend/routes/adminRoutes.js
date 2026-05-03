import express from "express";
import { db } from "../config/firebaseAdmin.js";
import { getAuth } from "firebase-admin/auth";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";
import * as adminAuthController from "../controllers/adminAuthController.js";
import { triggerBackup } from "../controllers/backupController.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

const router = express.Router();
const auth = getAuth();

/* ================= VERIFY TOKEN MIDDLEWARE ================= */
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    
    // Use jsonwebtoken verify instead of Firebase verifyIdToken
    // because the admin login generates a custom JWT
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Set uid and email for subsequent handlers
    req.uid = decoded.adminId;
    req.email = decoded.email;
    
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

/* ================= CREATE ADMIN USER ================= */
const createAdmin = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Create user in Firebase Authentication
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name || "Admin",
    });

    // Store admin profile in Firestore
    await db.collection("admins").doc(userRecord.uid).set({
      uid: userRecord.uid,
      email,
      name: name || "Admin",
      role: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
    });

    res.status(201).json({
      message: "Admin user created successfully",
      uid: userRecord.uid,
      email,
    });
  } catch (error) {
    console.error("Create admin error:", error);
    return handleFirestoreError(error, res, error.message);
  }
};

/* ================= GET ADMIN PROFILE ================= */
const getAdminProfile = async (req, res) => {
  try {
    const { adminId } = req.params;

    const adminDoc = await db.collection("admins").doc(adminId).get();

    if (!adminDoc.exists) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json(adminDoc.data());
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch admin profile");
  }
};

/* ================= GET ALL ADMINS ================= */
const getAllAdmins = async (req, res) => {
  try {
    const snapshot = await db.collection("admins").get();
    const admins = snapshot.docs.map(doc => doc.data());
    res.json(admins);
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch admins");
  }
};

/* ================= UPDATE ADMIN ================= */
const updateAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { name, isActive, role } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (role !== undefined) updateData.role = role;
    updateData.updatedAt = new Date().toISOString();

    await db.collection("admins").doc(adminId).update(updateData);

    res.json({ message: "Admin updated successfully" });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to update admin");
  }
};

/* ================= DELETE ADMIN ================= */
const deleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;

    // Delete from Firebase Auth
    await auth.deleteUser(adminId);

    // Delete from Firestore
    await db.collection("admins").doc(adminId).delete();

    res.json({ message: "Admin deleted successfully" });
  } catch (error) {
    console.error("Delete admin error:", error);
    return handleFirestoreError(error, res, error.message);
  }
};

/* ================= CHECK IF USER IS ADMIN ================= */
const isUserAdmin = async (req, res) => {
  try {
    const { uid } = req.params;

    // Verify the token uid matches the requested uid
    if (req.uid !== uid) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const adminDoc = await db.collection("admins").doc(uid).get();

    if (!adminDoc.exists) {
      return res.json({ isAdmin: false });
    }

    const adminData = adminDoc.data();
    res.json({
      isAdmin: true,
      role: adminData.role,
      name: adminData.name,
      isActive: adminData.isActive,
    });
  } catch (error) {
    console.error("Check admin error:", error);
    return handleFirestoreError(error, res, "Failed to check admin status");
  }
};

/* ================= DATABASE BACKUP ================= */
const exportBackup = async (req, res) => {
  try {
    const collections = [
      "products", 
      "orders", 
      "users", 
      "contactMessages", 
      "categories", 
      "feedbacks", 
      "occasions", 
      "banners", 
      "notifications",
      "admins"
    ];
    const backupData = {};

    console.log("Starting full database backup export...");

    for (const col of collections) {
      try {
        const snapshot = await db.collection(col).get();
        backupData[col] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        console.log(`- Backed up collection: ${col} (${backupData[col].length} docs)`);
      } catch (colError) {
        console.error(`Error backing up collection ${col}:`, colError);
        backupData[col] = []; // Continue with other collections if one fails
      }
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `vrfj_backup_${timestamp}.json`;

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
    res.json(backupData);

  } catch (error) {
    console.error("Critical Backup Error:", error);
    res.status(500).json({ 
      error: "Failed to generate backup", 
      message: error.message,
      details: error.stack 
    });
  }
};

// Routes - specific routes first
router.get("/backup", verifyToken, exportBackup);
router.post("/backup", verifyToken, triggerBackup);
router.post("/login", adminAuthController.login);
router.post("/register", adminAuthController.register);
router.post("/logout", adminAuthController.logout);
router.post("/verify", adminAuthController.verify);
router.post("/create", createAdmin);
router.get("/check/:uid", verifyToken, isUserAdmin);
router.get("/", getAllAdmins);
router.get("/:adminId", getAdminProfile);
router.put("/:adminId", updateAdmin);
router.delete("/:adminId", deleteAdmin);

export default router;
