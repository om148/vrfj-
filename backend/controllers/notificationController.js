import { db } from "../config/firebaseAdmin.js";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";

// SEND NOTIFICATION (Admin)
export const sendNotification = async (req, res) => {
    try {
        const { userId, title, message, type } = req.body;

        if (!title || !message) {
            return res.status(400).json({ error: "Title and message are required" });
        }

        const notificationData = {
            userId: userId || "all", // "all" for broadcast
            title,
            message,
            type: type || "info", // info, success, warning, etc.
            isRead: false,
            createdAt: new Date(),
        };

        const doc = await db.collection("notifications").add(notificationData);

        res.status(201).json({
            id: doc.id,
            message: "Notification sent successfully"
        });
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to send notification");
    }
};

// GET USER NOTIFICATIONS (User)
export const getUserNotifications = async (req, res) => {
    try {
        const { userId } = req.params;

        // Get personal and global notifications
        const [personalSnapshot, globalSnapshot] = await Promise.all([
            db.collection("notifications")
                .where("userId", "==", userId)
                .get(),
            db.collection("notifications")
                .where("userId", "==", "all")
                .get()
        ]);

        const personal = personalSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const global = globalSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Combine and sort
        const allNotifications = [...personal, ...global].sort((a, b) => 
            b.createdAt.toDate() - a.createdAt.toDate()
        );

        res.json(allNotifications);
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to fetch notifications");
    }
};

// MARK NOTIFICATION AS READ
export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection("notifications").doc(id).update({
            isRead: true,
            updatedAt: new Date()
        });
        res.json({ message: "Notification marked as read" });
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to update notification");
    }
};

// DELETE NOTIFICATION
export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection("notifications").doc(id).delete();
        res.json({ message: "Notification deleted" });
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to delete notification");
    }
};
