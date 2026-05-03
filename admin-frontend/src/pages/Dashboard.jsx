import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  FiBox, FiTag, FiUsers, FiShoppingCart, FiBarChart2, 
  FiArrowUp, FiArrowDown, FiActivity, FiStar, FiClock, FiDollarSign, FiZap, FiDownloadCloud
} from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/dashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const Dashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    users: 0,
    orders: 0,
    revenue: 0,
    pendingOrders: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes, userRes, orderRes] = await Promise.all([
          axios.get(`${API_URL}/api/products`),
          axios.get(`${API_URL}/api/categories`),
          axios.get(`${API_URL}/api/users/count`),
          axios.get(`${API_URL}/api/orders`)
        ]);

        const orders = orderRes.data || [];
        const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
        const pending = orders.filter(o => o.status === "pending").length;

        setStats({
          products: prodRes.data.length || 0,
          categories: catRes.data.length || 0,
          users: userRes.data.count || 0,
          orders: orders.length,
          revenue: totalRevenue,
          pendingOrders: pending
        });

        setRecentOrders(orders.slice(0, 5));
      } catch (err) {
        console.error("Dashboard error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const [backingUp, setBackingUp] = useState(false);
  const handleBackup = async () => {
    setBackingUp(true);
    try {
      // Use window.location.href for direct download if the API supports it
      // or use axios with responseType: 'blob'
      const response = await axios.get(`${API_URL}/api/admin/backup`, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`
        }
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      link.setAttribute('download', `vrfj_backup_${timestamp}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success("Database backup downloaded successfully!");
    } catch (err) {
      console.error("Backup failed", err);
      let errorMessage = err.message;
      
      // If the response is a Blob (due to responseType: 'blob'), we need to parse it to see the error message
      if (err.response?.data instanceof Blob) {
        try {
          const reader = new FileReader();
          reader.onload = () => {
             try {
               const errorData = JSON.parse(reader.result);
               toast.error("Backup failed: " + (errorData.message || errorData.error || err.message));
             } catch (e) {
               toast.error("Backup failed: " + err.message);
             }
          };
          reader.readAsText(err.response.data);
          return; // Reader is async
        } catch (e) {
          console.error("Error parsing blob error", e);
        }
      }
      
      toast.error("Backup failed: " + (err.response?.data?.message || err.message));
    } finally {
      setBackingUp(false);
    }
  };

  if (loading) return <div className="loading">Initializing Dashboard...</div>;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-titles">
          <h1>Seller Hub <span>Overview</span></h1>
          <div className="header-status-pill">
             <div className="status-indicator"></div>
             System Online & Processing
          </div>
        </div>
        
        <div className="header-actions">
           <button 
              className="btn-system-backup" 
              onClick={handleBackup} 
              disabled={backingUp}
            >
               <FiDownloadCloud />
               <span>{backingUp ? "Processing Backup..." : "Export Database"}</span>
            </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
             <div className="metric-icon-box" style={{ background: '#f0fdf4', color: '#10b981' }}>
                <FiBarChart2 />
             </div>
             <div className="metric-trend trend-up">
                <FiArrowUp /> 12%
             </div>
          </div>
          <h3>Total Revenue</h3>
          <div className="metric-value">₹{stats.revenue.toLocaleString()}</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
             <div className="metric-icon-box" style={{ background: '#eff6ff', color: '#3b82f6' }}>
                <FiShoppingCart />
             </div>
             <div className="metric-trend trend-up">
                <FiArrowUp /> 8%
             </div>
          </div>
          <h3>Active Orders</h3>
          <div className="metric-value">{stats.orders}</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
             <div className="metric-icon-box" style={{ background: '#faf5ff', color: '#a855f7' }}>
                <FiBox />
             </div>
             <div className="metric-trend">
                <FiZap /> Hot
             </div>
          </div>
          <h3>Total Inventory</h3>
          <div className="metric-value">{stats.products}</div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="section-card">
          <h2><FiActivity /> Recent Transactions</h2>
          <div className="transactions-table">
            <table>
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: '800', color: '#111111' }}>#{order.id?.substring(0, 8)}</td>
                    <td style={{ color: '#000000', fontWeight: '700' }}>{order?.customerName || "Guest User"}</td>
                    <td style={{ fontWeight: '800', color: '#10b981' }}>₹{order.totalAmount}</td>
                    <td><span className={`status-pill ${order.status === 'completed' ? 'success' : 'pending'}`}>{order.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="section-card">
          <h2><FiActivity /> Quick Management</h2>
          <div className="management-grid">
            <Link to="/add-product" className="manage-btn">
               <FiBox />
               <span>Add Product</span>
            </Link>
            <Link to="/users" className="manage-btn">
               <FiUsers />
               <span>Manage Users</span>
            </Link>
            <Link to="/payments" className="manage-btn">
               <FiDollarSign />
               <span>Revenue Logs</span>
            </Link>
            <Link to="/feedback" className="manage-btn">
               <FiStar />
               <span>User Reviews</span>
            </Link>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;