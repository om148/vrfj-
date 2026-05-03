import express from "express";
import {
    sendNotification,
    getUserNotifications,
    markAsRead,
    deleteNotification
} from "../controllers/notificationController.js";

const router = express.Router();

// Admin routes
router.post("/send", sendNotification);
router.delete("/:id", deleteNotification);

// User routes
router.get("/user/:userId", getUserNotifications);
router.patch("/:id/read", markAsRead);

export default router;
