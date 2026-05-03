import express from "express";
import {
  createOrder,
  getUserOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updateShippingAddress,
  deleteOrder,
} from "../controllers/ordersController.js";

const router = express.Router();

router.post("/", createOrder);

router.get("/user/:userId", getUserOrders);


router.get("/details/:orderId", getOrderById);

router.get("/", getAllOrders);

router.patch("/:orderId/status", updateOrderStatus);
router.patch("/:orderId/address", updateShippingAddress);

router.delete("/:orderId", deleteOrder);

export default router;