import { db } from "../config/firebaseAdmin.js";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";

// SAVE NEW PAYMENT RECORD
export const createPayment = async (req, res) => {
  try {
    const { 
      orderId, 
      paymentId, 
      userId, 
      userName, 
      status, 
      amount, 
      method, 
      date,
      cartInfo
    } = req.body;

    const doc = await db.collection("payment").add({
      orderId: orderId || `ORD_${Date.now()}`,
      paymentId: paymentId || `PAY_${Math.random().toString(36).substr(2, 9)}`,
      userId: userId || "Anonymous",
      userName: userName || "Guest",
      status: status || "completed", // dummy
      amount: Number(amount) || 0,
      method: method || "online",
      date: date || new Date(),
      cartInfo: cartInfo || [],
      createdAt: new Date()
    });
    
    res.json({ id: doc.id, message: "Payment recorded" });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to store payment record");
  }
};

// GET ALL PAYMENTS (FOR ADMIN)
export const getPayments = async (req, res) => {
  try {
    const snapshot = await db.collection("payment").orderBy("createdAt", "desc").get();
    const payments = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
        date: data.date?.toDate ? data.date.toDate().toISOString() : data.date
      };
    });
    res.json(payments);
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch payment records");
  }
};
