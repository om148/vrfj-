/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import { FiDollarSign, FiCalendar, FiUser, FiInfo, FiActivity, FiCreditCard, FiSmartphone, FiArrowLeft, FiTrash2, FiSearch, FiDownload } from "react-icons/fi";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/pages/Payment.css";

const Payment = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    search: "",
    method: "all",
    status: "all",
    fromDate: "",
    toDate: ""
  });
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const fetchPayments = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/payments`);
      setPayments(res.data || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const getMethodIcon = (method) => {
    switch (method?.toLowerCase()) {
      case 'credit-card':
      case 'credit card':
      case 'debit-card':
      case 'debit card':
      case 'card':
        return <FiCreditCard />;
      case 'upi':
        return <FiSmartphone />;
      default:
        return <FiDollarSign />;
    }
  };

  // Filter Logic
  const filteredPayments = payments.filter(p => {
    const matchesSearch = p.userName?.toLowerCase().includes(filter.search.toLowerCase()) || 
                          p.paymentId?.toLowerCase().includes(filter.search.toLowerCase()) ||
                          p.orderId?.toLowerCase().includes(filter.search.toLowerCase());
    
    const matchesMethod = filter.method === "all" || p.method?.toLowerCase() === filter.method.toLowerCase();
    
    const paymentStatus = p.status?.toLowerCase() || 'completed';
    const matchesStatus = filter.status === "all" || paymentStatus === filter.status.toLowerCase();

    // Date Filtering
    const pDate = new Date(p.createdAt || p.date);
    let matchesDate = true;
    if (filter.fromDate) {
      const from = new Date(filter.fromDate);
      from.setHours(0, 0, 0, 0);
      if (pDate < from) matchesDate = false;
    }
    if (filter.toDate) {
      const to = new Date(filter.toDate);
      to.setHours(23, 59, 59, 999);
      if (pDate > to) matchesDate = false;
    }
    
    return matchesSearch && matchesMethod && matchesStatus && matchesDate;
  });

  const resetFilters = () => {
    setFilter({
      search: "",
      method: "all",
      status: "all",
      fromDate: "",
      toDate: ""
    });
  };

  const convertToCSV = (array) => {
    if (!Array.isArray(array) || array.length === 0) return "";
    const headers = ["paymentId", "orderId", "userName", "amount", "method", "status", "createdAt"];
    const rows = [headers.join(",")];
    array.forEach(item => {
        const values = headers.map(h => `"${String(item[h] || 'N/A').replace(/"/g, '""')}"`);
        rows.push(values.join(","));
    });
    return rows.join("\r\n");
  };

  const downloadCsv = () => {
    if (filteredPayments.length === 0) return toast.warning("No data for export.");
    const csvString = convertToCSV(filteredPayments);
    const blob = new Blob([csvString], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `payment-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success("CSV Downloaded successfully");
  };

  // Metrics
  const totalRevenue = payments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const recentCount = payments.filter(p => {
    const d = new Date(p.createdAt || p.date);
    const now = new Date();
    return (now - d) < (24 * 60 * 60 * 1000); 
  }).length;

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="header-title">
          <button className="btn-back" onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#0a0a0a' }}>
            <FiArrowLeft />
          </button>
          <FiDollarSign className="header-icon" style={{ color: '#c9a050' }} />
          <h1 className="header-title-text">Revenue & Payments</h1>
        </div>
        
        <div className="header-stats-row">
           <div className="stat-pilled">
              <span>Total Revenue</span>
              <span className="cash">₹{totalRevenue.toLocaleString()}</span>
           </div>
           <div className="stat-pilled">
              <span>Today Payments</span>
              <span className="cash">{recentCount}</span>
           </div>
           <div className="stat-pilled">
              <span>Transactions</span>
              <span className="cash">{payments.length}</span>
           </div>
           
           <button onClick={downloadCsv} className="btn-download" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
               <FiDownload /> Export CSV
           </button>
        </div>
      </div>

      {/* MULTI LINE FILTER BAR */}
      <div className="filter-bar-payment-advanced">
        <div className="filter-row-top">
          <div className="filter-input-wrap">
            <FiSearch className="search-ico" />
            <input 
              type="text" 
              placeholder="Search by User, Order or Payment ID..." 
              value={filter.search}
              onChange={(e) => setFilter(p => ({ ...p, search: e.target.value }))}
            />
          </div>
          <select value={filter.method} onChange={(e) => setFilter(p => ({ ...p, method: e.target.value }))}>
            <option value="all">Methods: All</option>
            <option value="cod">COD</option>
            <option value="upi">UPI</option>
            <option value="credit-card">Credit Card</option>
            <option value="debit-card">Debit Card</option>
          </select>
          <select value={filter.status} onChange={(e) => setFilter(p => ({ ...p, status: e.target.value }))}>
            <option value="all">Status: All</option>
            <option value="completed">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="filter-row-bottom">
          <div className="date-input-group">
            <label>From:</label>
            <input 
              type="date" 
              value={filter.fromDate}
              onChange={(e) => setFilter(p => ({ ...p, fromDate: e.target.value }))}
            />
          </div>
          <div className="date-input-group">
            <label>To:</label>
            <input 
              type="date" 
              value={filter.toDate}
              onChange={(e) => setFilter(p => ({ ...p, toDate: e.target.value }))}
            />
          </div>
          <button className="btn-reset-light" onClick={resetFilters}>
            Reset Filters
          </button>
          <span className="results-count-alt">
             {filteredPayments.length} transactions found
          </span>
        </div>
      </div>

      {loading ? (
        <div className="loading">Analyzing transactions...</div>
      ) : (
        <div className="payment-list">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length > 0 ? filteredPayments.map(p => (
                <tr key={p.id}>
                  <td>
                     <div className="p-id">{p.paymentId || 'P-82910'}</div>
                     <div className="p-ord-id">ORD: {p.orderId?.slice(-8)}</div>
                  </td>
                  <td>
                    <div className="p-user-flex">
                      <div className="avatar-small">
                        {p.userName?.charAt(0) || 'C'}
                      </div>
                      <span className="p-username">{p.userName}</span>
                    </div>
                  </td>
                  <td className="p-amount">₹{Number(p.amount).toLocaleString()}</td>
                  <td>
                    <div className="p-method-pill">
                       {getMethodIcon(p.method)}
                       {p.method || 'online'}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${ (p.status?.toLowerCase() === 'pending') ? 'pending' : 'completed' }`}>
                      {p.status || 'completed'}
                    </span>
                  </td>
                  <td style={{ color: '#444444', fontSize: '13px', fontWeight: '600' }}>
                    { (p.createdAt || p.date) ? new Date(p.createdAt || p.date).toLocaleDateString('en-IN', {
                       day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    }) : 'N/A' }
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan="6" style={{ textAlign: 'center', padding: '100px', color: '#9ca3af' }}>
                      <FiActivity style={{ fontSize: '30px', marginBottom: '15px', opacity: 0.3 }} />
                      <p>No transactions found for the current filter.</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Payment;
