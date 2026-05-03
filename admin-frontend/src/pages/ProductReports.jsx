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
import { FiArrowLeft, FiFileText, FiRefreshCw, FiPackage, FiTrendingUp } from "react-icons/fi";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { toast } from "react-toastify";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const ORDER_API = `${API_URL}/api/orders`;
const PRODUCT_API = `${API_URL}/api/products`;

const ProductReports = () => {
    const [loading, setLoading] = useState(true);
    const [topProducts, setTopProducts] = useState([]);
    const [filters, setFilters] = useState({ category: "all", limit: 10 });

    useEffect(() => {
        fetchProductStats();
    }, []);

    const fetchProductStats = async () => {
        try {
            setLoading(true);
            const [ordersRes, productsRes] = await Promise.all([
                axios.get(ORDER_API),
                axios.get(PRODUCT_API)
            ]);
            
            const orders = ordersRes.data || [];
            const products = productsRes.data || [];

            const stats = {};
            orders.forEach(o => {
                o.items.forEach(item => {
                    const pid = item.product || item._id;
                    if (!stats[pid]) {
                        stats[pid] = { name: item.name, sales: 0, revenue: 0, category: item.category };
                    }
                    stats[pid].sales += (Number(item.quantity) || 0);
                    stats[pid].revenue += (Number(item.price) || 0) * (Number(item.quantity) || 0);
                });
            });

            const merged = Object.values(stats).sort((a,b) => b.revenue - a.revenue);
            setTopProducts(merged);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load product analytics.");
        } finally {
            setLoading(false);
        }
    };

    const downloadPdf = () => {
        const doc = new jsPDF("l", "mm", "a4");
        doc.setFontSize(18);
        doc.text("Top Selling Products", 14, 15);
        const tableColumn = ["PRODUCT NAME", "UNITS SOLD", "REVENUE", "CATEGORY"];
        const tableRows = topProducts.map(p => [p.name, p.sales, `Rs.${p.revenue.toLocaleString()}`, p.category || "N/A"]);
        doc.autoTable({ head: [tableColumn], body: tableRows, startY: 30, theme: 'grid' });
        doc.save(`product-report.pdf`);
    };

    if (loading) return <div className="reports-loading">Ranking Products...</div>;

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                   <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FiPackage /> Top Products</h2>
                   <p>Discover your best performing items by revenue and volume.</p>
                </div>
                <div className="header-actions">
                    <Link to="/reports" className="btn-back-link"><FiArrowLeft /> BACK TO REPORTS</Link>
                </div>
            </div>

            <div className="chart-card" style={{ background: '#fff', padding: '30px', borderRadius: '4px', border: '1px solid #e5e7eb', marginBottom: '30px' }}>
                <h3 style={{ margin: '0 0 25px 0', fontSize: '15px', fontWeight: '800' }}>Revenue by Top Products</h3>
                <div style={{ height: '350px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topProducts.slice(0, 10)} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888' }} />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#111', fontWeight: '800' }} width={150} />
                            <Tooltip cursor={{ fill: '#f8fafc' }} />
                            <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="chart-card tabular-card" style={{ width: '100%', minHeight: 'auto', background: '#fff', padding: '0', borderRadius: '4px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <div style={{ padding: '20px', background: '#f9fafb', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '13px', fontWeight: '800' }}>Product Performance Ranking</h3>
                    <button onClick={downloadPdf} className="btn-download" style={{ background: '#ef4444', color: '#fff' }}>
                        <FiFileText /> DOWNLOAD PDF
                    </button>
                </div>
                <div className="reports-table-container">
                    <table className="reports-table">
                        <thead>
                            <tr style={{ background: '#111827' }}>
                                <th style={{ color: '#fff' }}>RANK</th>
                                <th style={{ color: '#fff' }}>PRODUCT NAME</th>
                                <th style={{ color: '#fff' }}>UNITS SOLD</th>
                                <th style={{ color: '#fff' }}>REVENUE</th>
                                <th style={{ color: '#fff' }}>TREND</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topProducts.map((p, i) => (
                                <tr key={i}>
                                    <td style={{ fontWeight: '800', color: i < 3 ? '#f59e0b' : '#666' }}>#{i+1}</td>
                                    <td style={{ fontWeight: '800' }}>{p.name}</td>
                                    <td>{p.sales} Units</td>
                                    <td style={{ fontWeight: '800', color: '#10b981' }}>Rs.{p.revenue.toLocaleString()}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981', fontSize: '12px' }}>
                                            <FiTrendingUp /> Hot
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ProductReports;
