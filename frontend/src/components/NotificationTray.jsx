import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { FiBell, FiCheckCircle, FiInfo, FiAlertTriangle, FiPackage } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import "../styles/components/NotificationTray.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function NotificationTray() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showTray, setShowTray] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const trayRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/notifications/user/${user.id}`);
        setNotifications(res.data);
        setUnreadCount(res.data.filter(n => !n.isRead).length);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (trayRef.current && !trayRef.current.contains(e.target)) {
        setShowTray(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await axios.patch(`${API_URL}/api/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    await Promise.all(unread.map(n => axios.patch(`${API_URL}/api/notifications/${n.id}/read`).catch(() => { })));
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const getIconChip = (type) => {
    switch (type) {
      case "success": return <div className="notif-icon-chip success"><FiCheckCircle /></div>;
      case "warning": return <div className="notif-icon-chip warning"><FiAlertTriangle /></div>;
      case "error": return <div className="notif-icon-chip error"><FiAlertTriangle /></div>;
      case "order": return <div className="notif-icon-chip info"><FiPackage /></div>;
      default: return <div className="notif-icon-chip info"><FiInfo /></div>;
    }
  };

  const formatTime = (dateVal) => {
    if (!dateVal) return "";
    let d = null;
    try {
      if (dateVal.toDate && typeof dateVal.toDate === "function") {
        d = dateVal.toDate();
      } else if (typeof dateVal === "string" || typeof dateVal === "number") {
        d = new Date(dateVal);
      } else if (dateVal instanceof Date) {
        d = dateVal;
      } else if (dateVal.seconds) { // Firestore timestamp object
        d = new Date(dateVal.seconds * 1000);
      }
    } catch (e) { console.error("Date parse error", e); }

    if (!d || isNaN(d.getTime())) return "Recently";

    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  if (!user) return null;

  return (
    <div className="notification-wrapper" ref={trayRef}>
      <button
        className="nav-notification-btn"
        onClick={() => setShowTray(!showTray)}
        title="Notifications"
      >
        <div className="bell-icon-wrap">
          <FiBell size={20} />
          {unreadCount > 0 && (
            <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
          )}
        </div>
        <span>Alerts</span>
      </button>

      {showTray && (
        <div className="notification-tray">
          <div className="tray-header">
            <h3> Notifications {unreadCount > 0 && <span className="unread-dot-label">{unreadCount} New</span>}</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                style={{ background: "none", border: "none", fontSize: "10px", fontWeight: 900, cursor: "pointer", color: "#555", textTransform: "uppercase", letterSpacing: "1px" }}
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="tray-content">
            {notifications.length > 0 ? (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`notif-item ${notif.isRead ? "read" : "unread"}`}
                  onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
                >
                  {getIconChip(notif.type)}
                  <div className="notif-body">
                    <div className="notif-title-row">
                      <h4>{notif.title}</h4>
                      {!notif.isRead && <span className="unread-dot" />}
                    </div>
                    <p>{notif.message}</p>
                    <span className="notif-time">{formatTime(notif.createdAt)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-tray">
                <FiBell size={48} />
                <p>No notifications yet</p>
              </div>
            )}
          </div>

          <div className="tray-footer">
            <button onClick={() => setShowTray(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationTray;
