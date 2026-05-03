import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FiAlertCircle } from "react-icons/fi";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const AdminNotificationWatcher = () => {
  const [lastNotificationId, setLastNotificationId] = useState(null);

  useEffect(() => {
    const checkNotifications = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/notifications/user/admin`);
        const notifications = res.data || [];
        
        if (notifications.length > 0) {
          const latest = notifications[0];
          
          if (!latest.isRead && latest.id !== lastNotificationId) {
            setLastNotificationId(latest.id);
            
            // Special handling for low stock
            if (latest.title.includes("Stock") || latest.type === "warning") {
              toast.warning(
                <div>
                  <strong>{latest.title}</strong>
                  <p>{latest.message}</p>
                </div>, 
                { 
                  autoClose: false,
                  icon: <FiAlertCircle /> 
                }
              );
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch admin notifications:", err);
      }
    };

    // Poll every 30 seconds for new alerts
    const interval = setInterval(checkNotifications, 30000);
    checkNotifications(); // Initial check

    return () => clearInterval(interval);
  }, [lastNotificationId]);

  return null;
};

export default AdminNotificationWatcher;
