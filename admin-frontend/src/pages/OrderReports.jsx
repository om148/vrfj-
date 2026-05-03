/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from "recharts";
import { FiArrowLeft, FiFileText, FiRefreshCw, FiDownload } from "react-icons/fi";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const ORDER_API = `${API_URL}/api/orders`;

const OrderReports = () => {
    const [loading, setLoading] = useState(true);
    const [rawOrders, setRawOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    
    const [filters, setFilters] = useState({
        dateFrom: "",
        dateTo: "",
        status: "all",
        timeRange: "all"
    });

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const res = await axios.get(ORDER_API);
            const data = res.data || [];
            setRawOrders(data);
            setFilteredOrders(data);
        } catch (err) {
            console.error("Error fetching orders:", err);
            toast.error("Failed to load order data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let updated = [...rawOrders];

        if (filters.status !== "all") {
            updated = updated.filter(o => o.status === filters.status);
        }

        if (filters.timeRange === "weekly") {
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            updated = updated.filter(o => new Date(o.createdAt) >= oneWeekAgo);
        } else if (filters.timeRange.startsWith("month-")) {
            const m = parseInt(filters.timeRange.split("-")[1], 10);
            const currentYear = new Date().getFullYear();
            updated = updated.filter(o => {
                const date = new Date(o.createdAt);
                return date.getMonth() === m && date.getFullYear() === currentYear;
            });
        }

        if (filters.dateFrom) {
            updated = updated.filter(o => new Date(o.createdAt) >= new Date(filters.dateFrom));
        }

        if (filters.dateTo) {
            const upTo = new Date(filters.dateTo);
            upTo.setHours(23, 59, 59, 999);
            updated = updated.filter(o => new Date(o.createdAt) <= upTo);
        }

        setFilteredOrders(updated);
    }, [filters, rawOrders]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const resetFilters = () => {
        setFilters({ dateFrom: "", dateTo: "", status: "all", timeRange: "all" });
    };

    const downloadCsv = () => {
        if (filteredOrders.length === 0) return toast.warning("No data to export.");
        const headers = ["ORDER ID", "CUSTOMER", "PRODUCT", "QTY", "AMOUNT", "STATUS", "PAYMENT", "DATE"];
        const rows = filteredOrders.map(o => [
            (o._id || o.id || "").substring(0, 8).toUpperCase(),
            o.customerName || "Guest",
            o.items[0]?.name || "-",
            o.items.reduce((a, c) => a + (c.quantity || 0), 0),
            `Rs.${(o.totalAmount || 0).toLocaleString()}`,
            (o.status || "Pending").toUpperCase(),
            o.paymentMethod || "COD",
            new Date(o.createdAt).toLocaleDateString()
        ].map(v => `"${String(v).replace(/"/g, '""')}"`));

        const csvString = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
        const blob = new Blob([csvString], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `order-report-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("CSV Downloaded!");
    };

    const getTrendData = () => {
        const counts = {};
        const now = new Date();
        for(let i=14; i>=0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            counts[d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })] = 0;
        }

        filteredOrders.forEach(o => {
            const date = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (counts[date] !== undefined) {
                counts[date] += 1;
            }
        });
        return Object.keys(counts).map(date => ({ date, count: counts[date] }));
    };

    if (loading) return <div className="reports-loading">Analyzing Orders...</div>;

    const trendData = getTrendData();

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                   <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FiFileText /> Order Reports</h2>
                   <p>Comprehensive analytical view of your processing and historical orders.</p>
                </div>
                <div className="header-actions">
                    <Link to="/reports" className="btn-back-link" style={{ textDecoration: 'none', color: '#3b82f6', fontWeight: '800', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}><FiArrowLeft /> BACK TO REPORTS</Link>
                </div>
            </div>

            <div className="filter-panel-card" style={{ background: '#fff', padding: '20px', borderRadius: '4px', border: '1px solid #e5e7eb', marginBottom: '30px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="filter-field" style={{ flex: 1, minWidth: '150px' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666' }}>FROM DATE</label>
                        <input type="date" name="dateFrom" value={filters.dateFrom} onChange={handleFilterChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div className="filter-field" style={{ flex: 1, minWidth: '150px' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666' }}>TO DATE</label>
                        <input type="date" name="dateTo" value={filters.dateTo} onChange={handleFilterChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div className="filter-field" style={{ flex: 1, minWidth: '150px' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666' }}>TIME RANGE</label>
                        <select name="timeRange" value={filters.timeRange} onChange={handleFilterChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
                            <option value="all">All Time</option>
                            <option value="weekly">This Week (Last 7 Days)</option>
                            <optgroup label="Months (Current Year)">
                                <option value="month-0">January</option>
                                <option value="month-1">February</option>
                                <option value="month-2">March</option>
                                <option value="month-3">April</option>
                                <option value="month-4">May</option>
                                <option value="month-5">June</option>
                                <option value="month-6">July</option>
                                <option value="month-7">August</option>
                                <option value="month-8">September</option>
                                <option value="month-9">October</option>
                                <option value="month-10">November</option>
                                <option value="month-11">December</option>
                            </optgroup>
                        </select>
                    </div>
                    <div className="filter-field" style={{ flex: 1, minWidth: '150px' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666' }}>ALL STATUS</label>
                        <select name="status" value={filters.status} onChange={handleFilterChange} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
                            <option value="all">Select Status</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <button className="btn-reset-light" onClick={resetFilters}><FiRefreshCw /> Reset</button>
                        <button onClick={downloadCsv} className="btn-download">
                            <FiDownload /> Export CSV
                        </button>
                    </div>
                </div>
            </div>

            <div className="chart-card" style={{ background: '#fff', padding: '30px', borderRadius: '4px', border: '1px solid #e5e7eb', marginBottom: '30px' }}>
                <h3 style={{ margin: '0 0 25px 0', fontSize: '14px', fontWeight: '800', color: '#111', borderBottom: '1px solid #f0f0f0', paddingBottom: '15px' }}>Orders Trend (Filtered)</h3>
                <div style={{ height: '300px', width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} />
                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
                                {trendData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === trendData.length - 1 ? "#111827" : "#3b82f6"} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="chart-card tabular-card" style={{ width: '100%', minHeight: 'auto', background: '#fff', padding: '0', borderRadius: '4px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <div style={{ padding: '20px', background: '#f9fafb', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '13px', fontWeight: '800' }}>Orders List</h3>
                    <span style={{ fontSize: '12px', color: '#666' }}>Showing <strong>{filteredOrders.length}</strong> records</span>
                </div>
                <div className="reports-table-container">
                    <table className="reports-table">
                        <thead>
                            <tr style={{ background: '#111827' }}>
                                <th style={{ color: '#fff', padding: '15px' }}>ORDER ID</th>
                                <th style={{ color: '#fff', padding: '15px' }}>CUSTOMER</th>
                                <th style={{ color: '#fff', padding: '15px' }}>PRODUCT</th>
                                <th style={{ color: '#fff', padding: '15px' }}>QTY</th>
                                <th style={{ color: '#fff', padding: '15px' }}>AMOUNT</th>
                                <th style={{ color: '#fff', padding: '15px' }}>STATUS</th>
                                <th style={{ color: '#fff', padding: '15px' }}>PAYMENT</th>
                                <th style={{ color: '#fff', padding: '15px' }}>DATE</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '50px', color: '#999' }}>No orders matching your criteria.</td></tr>
                            ) : (
                                filteredOrders.map((o) => (
                                    <tr key={o._id || o.id}>
                                        <td style={{ fontWeight: '800', color: '#111', padding: '15px' }}>#{(o._id || o.id || "").substring(0, 8).toUpperCase()}</td>
                                        <td style={{ fontWeight: '700', padding: '15px' }}>{o.customerName || "Guest"}</td>
                                        <td style={{ fontSize: '13px', padding: '15px' }}>{o.items[0]?.name || "Item"} {o.items.length > 1 && `(+${o.items.length - 1})`}</td>
                                        <td style={{ fontWeight: '700', padding: '15px' }}>{o.items.reduce((a,c) => a + (c.quantity || 0), 0)}</td>
                                        <td style={{ fontWeight: '800', color: '#10b981', padding: '15px' }}>Rs.{(o.totalAmount || 0).toLocaleString()}</td>
                                        <td style={{ padding: '15px' }}>
                                            <span style={{ 
                                                padding: '4px 10px', 
                                                borderRadius: '4px', 
                                                fontSize: '10px', 
                                                fontWeight: '800',
                                                textTransform: 'uppercase',
                                                background: (o.status === 'delivered') ? '#dcfce7' : (o.status === 'cancelled') ? '#fee2e2' : '#f3f4f6',
                                                color: (o.status === 'delivered') ? '#166534' : (o.status === 'cancelled') ? '#991b1b' : '#374151'
                                            }}>
                                                {o.status || "pending"}
                                            </span>
                                        </td>
                                        <td style={{ fontSize: '12px', fontWeight: '700', color: '#666', padding: '15px' }}>{o.paymentMethod || "COD"}</td>
                                        <td style={{ fontSize: '13px', padding: '15px' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default OrderReports;
