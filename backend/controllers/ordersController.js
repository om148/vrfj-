import { db } from "../config/firebaseAdmin.js";
import { v4 as uuidv4 } from "uuid";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from "../utils/emailUtils.js";
import { clearProductsCache } from "./productController.js";

/* ================= CREATE ORDER ================= */
export const createOrder = async (req, res) => {
  try {
    const {
      userId,
      userEmail,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      totalAmount,
      paymentMethod,
    } = req.body;

    if (
      !userId ||
      !customerName ||
      !customerEmail ||
      !items?.length ||
      !totalAmount
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const orderId = uuidv4();

    const batch = db.batch();
    const orderRef = db.collection("orders").doc(orderId);

    // 🔥 PRE-FLIGHT STOCK CHECK & DEDUCTION
    if (items && items.length > 0) {
      for (const item of items) {
        if (item.id) {
          const productRef = db.collection("products").doc(item.id);
          const productDoc = await productRef.get();
          
          if (!productDoc.exists) {
            return res.status(404).json({ message: `Product ${item.name} not found` });
          }

          const currentStock = Number(productDoc.data().stock) || 0;
          const requestedQty = Number(item.quantity) || 1;

          if (currentStock < requestedQty) {
            return res.status(400).json({ 
              message: `Insufficient stock for ${item.name}. Available: ${currentStock}` 
            });
          }

          const newStock = currentStock - requestedQty;
          batch.update(productRef, { stock: newStock });

          // 🔥 ADMIN ALERT FOR LOW STOCK
          if (newStock <= 5) {
            db.collection("notifications").add({
              userId: "admin",
              title: "Low Stock Alert 🚨",
              message: `Product "${item.name}" is ${newStock === 0 ? 'OUT OF STOCK' : 'running low'} (${newStock} left).`,
              type: "warning",
              isRead: false,
              createdAt: new Date()
            }).catch(e => console.error("Admin Notif Error:", e));
          }
        }
      }
    }

    let paymentStatus = "pending";
    let orderStatus = "pending";

    // Dummy Online Payment
    if (paymentMethod && paymentMethod !== "cod") {
      paymentStatus = "paid";
      orderStatus = "pending";
    }

    const order = {
      _id: orderId,
      userId,
      userEmail,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      totalAmount,
      paymentMethod: paymentMethod || "cod",
      paymentStatus,
      status: orderStatus,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    batch.set(orderRef, order);
    
    // 🔥 COMMIT BATCH
    await batch.commit();

    // 🔥 CLEAR PRODUCT CACHE (Update admin stock view)
    clearProductsCache();


    // 🔥 FIRE EMAIL ASYNC
    sendOrderConfirmationEmail(order).catch(err => console.error("Email Error:", err));

    // 🔥 ADD USER NOTIFICATION
    db.collection("notifications").add({
      userId: userId,
      title: "Order Placed Successfully!",
      message: `Your order ${orderId} has been placed. Total amount: ₹${totalAmount}.`,
      type: "success",
      isRead: false,
      createdAt: new Date()
    }).catch(err => console.error("Notification Error:", err));

    res.status(201).json({
      message: "Order created",
      orderId: orderId,   // 🔥 IMPORTANT FIX
      order,
    });
  } catch (error) {
    // all errors funnel through helper
    return handleFirestoreError(error, res);
  }
};

/* ================= GET SINGLE ORDER ================= */
export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    const doc = await db.collection("orders").doc(orderId).get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(doc.data());
  } catch (error) {
    return handleFirestoreError(error, res);
  }
};

/* ================= GET USER ORDERS ================= */
export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    const snapshot = await db
      .collection("orders")
      .where("userId", "==", userId)
      .get();

    const orders = snapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(orders);
  } catch (error) {
    return handleFirestoreError(error, res);
  }
};

/* ================= GET ALL ORDERS ================= */
export const getAllOrders = async (req, res) => {
  try {
    // Get all orders without limit
    let query = db.collection("orders")
      .orderBy("createdAt", "desc");

    const snapshot = await query.get();

    const orders = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    res.json(orders);
  } catch (error) {
    return handleFirestoreError(error, res);
  }
};

/* ================= UPDATE STATUS ================= */
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const allowed = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "returned",
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const orderRef = db.collection("orders").doc(orderId);
    const doc = await orderRef.get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Order not found" });
    }

    const orderData = doc.data();

    let updatedData = {
      status,
      updatedAt: new Date().toISOString(),
    };

    // 🔥 COD AUTO PAYMENT WHEN DELIVERED
    if (
      orderData.paymentMethod === "cod" &&
      status === "delivered"
    ) {
      updatedData.paymentStatus = "paid";

      // Also update the payment collection record
      const paymentSnap = await db.collection("payment")
        .where("orderId", "==", orderId)
        .limit(1)
        .get();
        
      if (!paymentSnap.empty) {
        await db.collection("payment").doc(paymentSnap.docs[0].id).update({
          status: "completed",
          updatedAt: new Date()
        });
      }
    }

    if (status === "delivered") {
      updatedData.deliveredAt = new Date().toISOString();
    }

    await orderRef.update(updatedData);

    // 🔥 FIRE EMAIL ASYNC
    sendOrderStatusEmail(orderId, status, orderData.customerEmail).catch(err => console.error("Status Email Error:", err));

    // 🔥 ADD USER NOTIFICATION
    let msg = `Your order ${orderId} status has been updated to: ${status.toUpperCase()}.`;
    if (status === "delivered") {
      msg += " Hope you love your product! You have a 7-day return window from today.";
    }

    db.collection("notifications").add({
      userId: orderData.userId,
      title: `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: msg,
      type: status === "delivered" ? "success" : "info",
      isRead: false,
      createdAt: new Date()
    }).catch(err => console.error("Notification Error:", err));

    // STOCK RESTORE ON CANCEL/RETURN
    const isNowCancelledOrReturned = (status === "cancelled" || status === "returned");
    const wasAlreadyCancelledOrReturned = (orderData.status === "cancelled" || orderData.status === "returned");

    if (isNowCancelledOrReturned && !wasAlreadyCancelledOrReturned && orderData.items) {
      for (const item of orderData.items) {
        if (item.id) {
          const productRef = db.collection("products").doc(item.id);
          const productDoc = await productRef.get();
          if (productDoc.exists) {
            const currentStock = Number(productDoc.data().stock) || 0;
            const quantityToRestore = Number(item.quantity) || 1;
            await productRef.update({
              stock: currentStock + quantityToRestore,
              updatedAt: new Date()
            });
          }
        }
      }
    }

    // 🔥 CLEAR PRODUCT CACHE (Update admin stock view)
    clearProductsCache();

    res.json({ message: "Status updated successfully" });
  } catch (error) {
    return handleFirestoreError(error, res);
  }
};

/* ================= UPDATE ADDRESS ================= */
export const updateShippingAddress = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { shippingAddress, customerPhone } = req.body;

    await db.collection("orders").doc(orderId).update({
      shippingAddress,
      customerPhone,
      updatedAt: new Date().toISOString(),
    });

    res.json({ message: "Address updated" });
  } catch (error) {
    return handleFirestoreError(error, res);
  }
};

/* ================= DELETE ORDER (CASCADE) ================= */
export const deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // 1️⃣  Get order data first (for stock restore + userId)
    const orderRef = db.collection("orders").doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return res.status(404).json({ message: "Order not found" });
    }

    const orderData = orderDoc.data();
    const batch = db.batch();

    // 2️⃣  Delete the order itself
    batch.delete(orderRef);

    // 3️⃣  Delete linked payment records (match by orderId field)
    const paymentSnap = await db.collection("payment")
      .where("orderId", "==", orderId)
      .get();
    paymentSnap.forEach(doc => batch.delete(doc.ref));

    // 4️⃣  Delete linked notifications for this userId mentioning the orderId
    if (orderData.userId) {
      const notifSnap = await db.collection("notifications")
        .where("userId", "==", orderData.userId)
        .get();
      notifSnap.forEach(doc => {
        // Only delete notifications that reference this specific order
        const msg = doc.data().message || "";
        if (msg.includes(orderId)) batch.delete(doc.ref);
      });
    }

    // 5️⃣  Restore stock if order was NOT already cancelled/returned
    const alreadyCancelled =
      orderData.status === "cancelled" || orderData.status === "returned";

    if (!alreadyCancelled && orderData.items?.length) {
      for (const item of orderData.items) {
        if (item.id) {
          const productRef  = db.collection("products").doc(item.id);
          const productDoc  = await productRef.get();
          if (productDoc.exists) {
            const current = Number(productDoc.data().stock) || 0;
            const quantity = Number(item.quantity) || 1;
            batch.update(productRef, { stock: current + quantity, updatedAt: new Date() });
          }
        }
      }
    }

    // 6️⃣  Commit everything atomically
    await batch.commit();

    // 🔥 CLEAR PRODUCT CACHE (Update admin stock view)
    clearProductsCache();

    res.json({
      message: "Order and all related records deleted successfully",
      deletedPayments: paymentSnap.size
    });
  } catch (error) {
    return handleFirestoreError(error, res);
  }
};


