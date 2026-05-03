import express from "express";
import {
  submitContact,
  getContacts,
  markAsRead,
  deleteContact,
  adminReply,
  getUserContacts,
} from "../controllers/contactController.js";

const router = express.Router();

// Public route - submit contact form
router.post("/", submitContact);
router.get("/history/:email", getUserContacts); // Fetch user's own history by email

// Protected admin routes (optional - you can add auth middleware later)
router.get("/", getContacts); // Get all contacts
router.patch("/:id/read", markAsRead); // Mark as read
router.patch("/:id/reply", adminReply); // Admin text reply
router.delete("/:id", deleteContact); // Delete contact

export default router;
