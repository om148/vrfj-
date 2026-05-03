import express from "express";
import { getCloudinarySignature } from "../controllers/uploadController.js";

const router = express.Router();

router.get("/signature", getCloudinarySignature);

export default router;
