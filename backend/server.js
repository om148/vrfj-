import 'dotenv/config';
import express from "express";
import cors from "cors";
import dns from "dns";

// Force Node.js to prioritize IPv4 over poorly configured local IPv6 networks 
// to prevent Firestore Auth 'EHOSTUNREACH' connection crashes.
dns.setDefaultResultOrder('ipv4first');

import userRoutes from "./routes/userRoutes.js";
import productsRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import ordersRoutes from "./routes/ordersRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

import occasionRoutes from "./routes/occasionRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Set up CORS with explicit options
app.use(cors({
  origin: true, // Reflects request origin
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
}));

// Prevention of MIME type sniffing (CORB assistant)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.use(express.json());

// Log incoming requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Static folder for local uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/users", userRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/occasions", occasionRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);

// Catch-all 404 handler for API routes
app.use((req, res, next) => {
  res.status(404).json({ 
    error: "Not Found", 
    message: `The requested endpoint ${req.method} ${req.url} does not exist on this server.`
  });
});

// Global internal error handler
app.use((err, req, res, next) => {
  console.error("Critical Server Error:", err.stack);
  res.status(500).json({ 
    error: "Internal Server Error", 
    message: err.message || "An unexpected error occurred."
  });
});

app.listen(4000, "0.0.0.0", () => {
  console.log("Server running on http://localhost:4000");
});