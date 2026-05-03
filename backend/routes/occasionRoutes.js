import express from "express";
import {
  getOccasions,
  createOccasion,
  updateOccasion,
  deleteOccasion
} from "../controllers/occasionController.js";

const router = express.Router();

router.get("/", getOccasions);
router.post("/", createOccasion);
router.put("/:id", updateOccasion);
router.delete("/:id", deleteOccasion);

export default router;
