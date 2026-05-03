import { db } from "../config/firebaseAdmin.js";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";

// ADD FEEDBACK (User)
export const addFeedback = async (req, res) => {
    try {
        const { name, rating, comment, orderId, productName, productImage, productId } = req.body;

        if (!rating || !comment) {
            return res.status(400).json({ error: "Rating and comment are required" });
        }

        const doc = await db.collection("feedbacks").add({
            name: name || "Anonymous",
            rating: Number(rating),
            comment,
            orderId: orderId || null,
            productId: productId || null,
            productName: productName || null,
            productImage: productImage || null,
           
            createdAt: new Date(),
            updatedAt: new Date(),
            status: "approved" // 🔥 FIXED: User wants them visible by default
        });

        res.status(201).json({
            id: doc.id,
            message: "Feedback submitted successfully"
        });
    } catch (error) {
        return handleFirestoreError(error, res, error.message);
    }
};

// GET ALL APPROVED FEEDBACKS (User Frontend)
export const getApprovedFeedbacks = async (req, res) => {
    try {
        const { productId } = req.query;

        let query = db.collection("feedbacks")
            .where("status", "==", "approved");

        if (productId) {
            query = query.where("productId", "==", productId);
        }

        const snapshot = await query.get();

        const feedbacks = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.json(feedbacks);
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to fetch feedbacks");
    }
};

// GET ALL FEEDBACKS (Admin)
export const getAllFeedbacks = async (req, res) => {
    try {
        const snapshot = await db.collection("feedbacks")
            .orderBy("createdAt", "desc")
            .get();

        const feedbacks = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.json(feedbacks);
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to fetch all feedbacks");
    }
};

// UPDATE FEEDBACK STATUS (Admin)
export const updateFeedbackStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ error: "Status is required" });
        }

        await db.collection("feedbacks").doc(id).update({
            status,
            updatedAt: new Date()
        });

        res.json({ message: `Feedback marked as ${status}` });
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to update feedback status");
    }
};

// DELETE FEEDBACK (Admin)
export const deleteFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection("feedbacks").doc(id).delete();
        res.json({ message: "Feedback deleted successfully" });
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to delete feedback");
    }
};

// REPLY TO FEEDBACK (Admin)
export const replyToFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminReply } = req.body;

        if (!adminReply) {
            return res.status(400).json({ error: "Reply text is required" });
        }

        await db.collection("feedbacks").doc(id).update({
            adminReply,
            adminReplyDate: new Date(),
            updatedAt: new Date()
        });

        res.json({ message: "Reply added successfully" });
    } catch (error) {
        return handleFirestoreError(error, res, "Failed to reply to feedback");
    }
};
