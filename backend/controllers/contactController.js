import { db } from "../config/firebaseAdmin.js";
import admin from "firebase-admin";
import { sendContactReplyEmail } from "../utils/emailUtils.js";

// Save contact form submission
export const submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // Save to Firestore
    const docRef = await db.collection("contactMessages").add({
      name,
      email,
      phone: phone || "",
      subject,
      message,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      status: "unread",
      reply: "",
      repliedAt: null
    });

    res.status(201).json({
      success: true,
      message: "Thank you! We'll get back to you soon.",
      data: {
        id: docRef.id,
        ...{ name, email, phone, subject, message },
      },
    });
  } catch (error) {
    console.error("Contact form submission error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error. Please try again later.",
      error: error.message,
    });
  }
};

// Get all contact submissions (admin only)
export const getContacts = async (req, res) => {
  try {
    const snapshot = await db.collection("contactMessages").orderBy("createdAt", "desc").get();

    const contacts = [];
    snapshot.forEach((doc) => {
      contacts.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    res.status(200).json(contacts);
  } catch (error) {
    console.error("Get contacts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve contacts",
      error: error.message,
    });
  }
};

// Mark contact as read (admin only)
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    await db.collection("contactMessages").doc(id).update({ 
       read: true,
       status: "read" 
    });

    res.status(200).json({
      success: true,
      message: "Contact marked as read",
    });
  } catch (error) {
    console.error("Mark as read error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update contact status",
      error: error.message,
    });
  }
};

// Delete contact submission (admin only)
export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    await db.collection("contactMessages").doc(id).delete();

    res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    console.error("Delete contact error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete contact",
      error: error.message,
    });
  }
};

// Admin Reply Text
export const adminReply = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply) return res.status(400).json({ message: "Reply cannot be empty" });

    const doc = await db.collection("contactMessages").doc(id).get();
    if (!doc.exists) return res.status(404).json({ message: "Contact not found" });

    await db.collection("contactMessages").doc(id).update({
      reply,
      repliedAt: admin.firestore.FieldValue.serverTimestamp(),
      status: "replied"
    });

    // Send Notification Email
    sendContactReplyEmail(doc.data(), reply).catch(e => console.error("Reply Email Error:", e));

    // 🔥 ADD USER NOTIFICATION (if user registered with that email)
    const userSnapshot = await db.collection("users").where("email", "==", doc.data().email).get();
    if (!userSnapshot.empty) {
       const userDoc = userSnapshot.docs[0];
       db.collection("notifications").add({
         userId: userDoc.id,
         title: "New Reply to Your Message",
         message: `An admin has replied to your message: "${doc.data().subject}". Check your email for more details.`,
         type: "info",
         isRead: false,
         createdAt: new Date()
       }).catch(err => console.error("Notification Error:", err));
    }

    res.status(200).json({ success: true, message: "Reply sent successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// User Message History
export const getUserContacts = async (req, res) => {
  try {
    const { email } = req.params;
    if (!email) return res.status(400).json({ message: "Email required" });

    const snapshot = await db.collection("contactMessages")
      .where("email", "==", email)
      .get();

    const history = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      
    res.json(history);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
