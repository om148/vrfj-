import React from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import AdminNotificationWatcher from "../components/AdminNotificationWatcher";
import "../styles/layouts/adminLayout.css";

const AdminLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <div className={`admin-layout ${isCollapsed ? "sidebar-collapsed" : ""}`}>
      <AdminNotificationWatcher />
      <Navbar />
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <main className="admin-main">
        <div className="admin-content-wrapper">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
