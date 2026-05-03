import { db } from "../config/firebaseAdmin.js";

async function run() {
  const orders = await db.collection("orders").get();
  console.log(`Checking ${orders.size} orders...`);
  
  let createdCount = 0;
  for (const doc of orders.docs) {
    const orderData = doc.data();
    const orderId = doc.id;
    
    // Check if a payment record already exists for this orderId
    const payment = await db.collection("payment")
      .where("orderId", "==", orderId)
      .limit(1)
      .get();
      
    if (payment.empty) {
      console.log(`Creating missing payment for Order: ${orderId}`);
      
      const paymentStatus = (orderData.paymentStatus === "paid" || orderData.status === "delivered") ? "completed" : "pending";
      
      await db.collection("payment").add({
        orderId: orderId,
        paymentId: `PAY_MIGRATE_${Math.random().toString(36).substr(2, 9)}`,
        userId: orderData.userId || "Anonymous",
        userName: orderData.customerName || "Guest",
        status: paymentStatus,
        amount: Number(orderData.totalAmount) || 0,
        method: orderData.paymentMethod || "cod",
        date: orderData.createdAt ? new Date(orderData.createdAt) : new Date(),
        cartInfo: orderData.items || [],
        createdAt: orderData.createdAt ? new Date(orderData.createdAt) : new Date()
      });
      createdCount++;
    }
  }
  console.log(`Migration completed. Created ${createdCount} missing payment records.`);
  process.exit(0);
}

run().catch(err => {
  console.error("Migration Error:", err);
  process.exit(1);
});
