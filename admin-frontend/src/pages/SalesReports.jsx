/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart
} from "recharts";
import { FiArrowLeft, FiFileText, FiTrendingUp, FiRefreshCw, FiDownload } from "react-icons/fi";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const ORDER_API = `${API_URL}/api/orders`;

const SalesReports = () => {
    const [loading, setLoading] = useState(true);
    const [rawOrders, setRawOrders] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [filters, setFilters] = useState({
        dateFrom: "",
        dateTo: "",
        groupBy: "daily"
    });

    useEffect(() => {
        fetchSales();
    }, []);

    const fetchSales = async () => {
        try {
            setLoading(true);
            const res = await axios.get(ORDER_API);
            const orders = res.data || [];
            setRawOrders(orders);
            processData(orders, filters);
        } catch (err) {
            console.error("Error fetching sales data:", err);
            toast.error("Failed to load sales report.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        processData(rawOrders, filters);
    }, [filters, rawOrders]);

    const processData = (orders, f) => {
        let filtered = [...orders];

        if (f.dateFrom) {
            filtered = filtered.filter(o => new Date(o.createdAt) >= new Date(f.dateFrom));
        }
        if (f.dateTo) {
            const upTo = new Date(f.dateTo);
            upTo.setHours(23, 59, 59, 999);
            filtered = filtered.filter(o => new Date(o.createdAt) <= upTo);
        }

        const groups = {};
        filtered.forEach(o => {
            const date = new Date(o.createdAt).toLocaleDateString();
            if (!groups[date]) {
                groups[date] = { date, orders: 0, items: 0, revenue: 0 };
            }
            groups[date].orders += 1;
            groups[date].items += o.items.reduce((a, c) => a + (c.quantity || 0), 0);
            groups[date].revenue += (Number(o.totalAmount) || 0);
        });

        const sorted = Object.values(groups).sort((a, b) => new Date(b.date) - new Date(a.date));
        setFilteredData(sorted);
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const downloadCsv = () => {
        if (filteredData.length === 0) return toast.warning("No data to export.");
        const headers = ["DATE", "TOTAL ORDERS", "ITEMS SOLD", "REVENUE", "AVG. VALUE"];
        const rows = filteredData.map(d => [
            d.date, d.orders, d.items,
            `Rs.${d.revenue.toLocaleString()}`,
            `Rs.${(d.revenue / d.orders).toFixed(0)}`
        ].map(v => `"${String(v).replace(/"/g, '""')}"`));
        const csvString = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
        const blob = new Blob([csvString], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Sales CSV Downloaded!");
    };

    if (loading) return <div className="reports-loading">Loading Sales Analytics...</div>;

    const totalRevenue = filteredData.reduce((a, c) => a + c.revenue, 0);
    const totalOrders = filteredData.reduce((a, c) => a + c.orders, 0);
    const avgOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                   <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FiTrendingUp /> Sales Reports</h2>
                   <p>Monitor your daily sales performance and revenue growth.</p>
                </div>
                <div className="header-actions">
                    <Link to="/reports" className="btn-back-link"><FiArrowLeft /> BACK TO REPORTS</Link>
                </div>
            </div>

            <div className="header-stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
                <div className="stat-card-premium" style={{ background: '#fff' }}>
                    <span className="stat-label">Total Sales</span>
                    <span className="stat-value">₹{totalRevenue.toLocaleString()}</span>
                    <span className="stat-sublabel">Net revenue generated</span>
                </div>
                <div className="stat-card-premium" style={{ background: '#fff' }}>
                    <span className="stat-label">Avg. Order Value</span>
                    <span className="stat-value">₹{Number(avgOrderValue).toLocaleString()}</span>
                    <span className="stat-sublabel">Per transaction average</span>
                </div>
                <div className="stat-card-premium" style={{ background: '#fff' }}>
                    <span className="stat-label">Total Volume</span>
                    <span className="stat-value">{totalOrders} Orders</span>
                    <span className="stat-sublabel">Transaction count</span>
                </div>
            </div>

            <div className="filter-panel-card" style={{ background: '#fff', padding: '20px', borderRadius: '4px', border: '1px solid #e5e7eb', marginBottom: '30px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="filter-field">
                        <label style={{ fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666', display: 'block' }}>FROM DATE</label>
                        <input type="date" name="dateFrom" value={filters.dateFrom} onChange={handleFilterChange} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div className="filter-field">
                        <label style={{ fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666', display: 'block' }}>TO DATE</label>
                        <input type="date" name="dateTo" value={filters.dateTo} onChange={handleFilterChange} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    </div>
                    <div className="filter-field">
                        <label style={{ fontSize: '11px', fontWeight: '800', marginBottom: '8px', color: '#666', display: 'block' }}>GROUP BY</label>
                        <select name="groupBy" value={filters.groupBy} onChange={handleFilterChange} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <button onClick={downloadCsv} className="btn-download" style={{ marginLeft: 'auto' }}>
                        <FiDownload /> Export CSV
                    </button>
                </div>
            </div>

            <div className="chart-card" style={{ background: '#fff', padding: '30px', borderRadius: '4px', border: '1px solid #e5e7eb', marginBottom: '30px' }}>
                <h3 style={{ margin: '0 0 25px 0', fontSize: '15px', fontWeight: '800' }}>Sales Trend</h3>
                <div style={{ height: '350px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[...filteredData].reverse()}>
                            <defs>
                                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888' }} />
                            <Tooltip cursor={{ stroke: '#8b5cf6', strokeWidth: 1 }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                            <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="chart-card tabular-card" style={{ width: '100%', minHeight: 'auto', background: '#fff', padding: '0', borderRadius: '4px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <div style={{ padding: '20px', background: '#f9fafb', borderBottom: '1px solid #f0f0f0' }}>
                    <h3 style={{ margin: 0, fontSize: '13px', fontWeight: '800' }}>Execution Details</h3>
                </div>
                <div className="reports-table-container">
                    <table className="reports-table">
                        <thead>
                            <tr style={{ background: '#111827' }}>
                                <th style={{ color: '#fff' }}>DATE</th>
                                <th style={{ color: '#fff' }}>TOTAL ORDERS</th>
                                <th style={{ color: '#fff' }}>ITEMS SOLD</th>
                                <th style={{ color: '#fff' }}>REVENUE</th>
                                <th style={{ color: '#fff' }}>AVG. VALUE</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((d, i) => (
                                <tr key={i}>
                                    <td style={{ fontWeight: '800' }}>{d.date}</td>
                                    <td>{d.orders}</td>
                                    <td>{d.items}</td>
                                    <td style={{ fontWeight: '800', color: '#10b981' }}>Rs.{d.revenue.toLocaleString()}</td>
                                    <td style={{ color: '#666' }}>Rs.{(d.revenue / d.orders).toFixed(0).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SalesReports;
