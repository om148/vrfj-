import express from "express";
import {
    addFeedback,
    getApprovedFeedbacks,
    getAllFeedbacks,
    updateFeedbackStatus,
    deleteFeedback,
    replyToFeedback
} from "../controllers/feedbackController.js";

const router = express.Router();

// User routes
router.post("/", addFeedback);
router.get("/", getApprovedFeedbacks);

// Admin routes
router.get("/all", getAllFeedbacks);
router.patch("/:id/status", updateFeedbackStatus);
router.patch("/:id/reply", replyToFeedback);
router.delete("/:id", deleteFeedback);

export default router;
