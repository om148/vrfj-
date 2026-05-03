import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";
import {
  FiGrid,
  FiBox,
  FiTag,
  FiShoppingCart,
  FiMessageSquare,
  FiUsers,
  FiBarChart,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiLayers,
  FiDollarSign,
  FiMail,
  FiAward,
  FiChevronDown,
  FiChevronUp,
  FiPieChart,
  FiList
} from "react-icons/fi";
import "../styles/components/sidebar.css";

function Sidebar({ isCollapsed, setIsCollapsed }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAdminAuth();
  const [showReportsSub, setShowReportsSub] = useState(location.pathname.startsWith("/reports"));

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const handleLogout = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const token = localStorage.getItem("adminToken");
      await fetch(`${API_URL}/api/admin/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isReportsActive = location.pathname.startsWith("/reports") || location.pathname === "/payments";

  return (
    <aside className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
      <nav className="sidebar-nav">
        <div className="sidebar-menu">
          <Link to="/" className={`sidebar-link ${location.pathname === "/" ? "active" : ""}`}>
            <FiGrid className="sidebar-icon" />
            <span className="sidebar-text">Dashboard</span>
          </Link>

          <Link to="/categories" className={`sidebar-link ${location.pathname === "/categories" ? "active" : ""}`}>
            <FiTag className="sidebar-icon" />
            <span className="sidebar-text">Categories</span>
          </Link>

          <Link to="/products" className={`sidebar-link ${location.pathname === "/products" ? "active" : ""}`}>
            <FiBox className="sidebar-icon" />
            <span className="sidebar-text">Products</span>
          </Link>

          <Link to="/orders" className={`sidebar-link ${location.pathname === "/orders" ? "active" : ""}`}>
            <FiShoppingCart className="sidebar-icon" />
            <span className="sidebar-text">Orders</span>
          </Link>

          <div className="sidebar-section-label">Communications</div>

          <Link to="/contact-messages" className={`sidebar-link ${location.pathname === "/contact-messages" ? "active" : ""}`}>
            <FiMail className="sidebar-icon" />
            <span className="sidebar-text">Contact Messages</span>
          </Link>

          <Link to="/feedback" className={`sidebar-link ${location.pathname === "/feedback" ? "active" : ""}`}>
            <FiMessageSquare className="sidebar-icon" />
            <span className="sidebar-text">Product Reviews</span>
          </Link>

          <div className="sidebar-section-label">System</div>

          {/* Reports Dropdown */}
          <div className={`report-dropdown-wrapper ${isReportsActive ? "active" : ""}`}>
            <div
              className={`sidebar-link dropdown-header ${isReportsActive ? "active" : ""}`}
              onClick={() => setShowReportsSub(!showReportsSub)}
              style={{ cursor: 'pointer' }}
            >
              <FiBarChart className="sidebar-icon" />
              <span className="sidebar-text">Reports</span>
              {!isCollapsed && (showReportsSub ? <FiChevronUp className="dropdown-arrow" /> : <FiChevronDown className="dropdown-arrow" />)}
            </div>

            {showReportsSub && !isCollapsed && (
              <div className="sidebar-submenu">
                <Link to="/reports/users" className={`sidebar-link submenu-link ${location.pathname === "/reports/users" ? "active" : ""}`}>
                  <FiUsers className="sidebar-icon" />
                  <span className="sidebar-text">User Report</span>
                </Link>
                <Link to="/reports/stock" className={`sidebar-link submenu-link ${location.pathname === "/reports/stock" ? "active" : ""}`}>
                  <FiBox className="sidebar-icon" />
                  <span className="sidebar-text">Stock Report</span>
                </Link>
                <Link to="/reports/payments" className={`sidebar-link submenu-link ${location.pathname === "/reports/payments" ? "active" : ""}`}>
                  <FiDollarSign className="sidebar-icon" />
                  <span className="sidebar-text">Payment Report</span>
                </Link>
                <Link to="/reports/orders" className={`sidebar-link submenu-link ${location.pathname === "/reports/orders" ? "active" : ""}`}>
                  <FiList className="sidebar-icon" />
                  <span className="sidebar-text">Order Report</span>
                </Link>
              </div>
            )}
          </div>

          <Link to="/users" className={`sidebar-link ${location.pathname === "/users" ? "active" : ""}`}>
            <FiUsers className="sidebar-icon" />
            <span className="sidebar-text">Users</span>
          </Link>

          {/* Separate Logout wrapper to push it to the bottom */}
          <button onClick={handleLogout} className="sidebar-link logout-btn">
            <FiLogOut className="sidebar-icon" />
            <span className="sidebar-text">Sign Out</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;
