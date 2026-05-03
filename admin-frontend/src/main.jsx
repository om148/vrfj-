import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import App from "./App";
import "./index.css";
import { AdminAuthProvider } from "./context/AdminAuthContext";

// global response interceptor to catch Firestore/quota errors and show a friendly message
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // backend may supply error.response.data.message or .error
    const data = error?.response?.data;
    const msg = (data && (data.error || data.message)) || error.message;
    if (msg && /quota|limit/i.test(msg)) {
      const friendly = "Service temporarily unavailable. Please try again later.";
      if (data) {
        if (data.error) data.error = friendly;
        if (data.message) data.message = friendly;
      }
      error.message = friendly;
    }
    return Promise.reject(error);
  }
);


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AdminAuthProvider>
        <App />
      </AdminAuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);