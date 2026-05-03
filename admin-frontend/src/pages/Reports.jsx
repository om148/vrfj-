/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";
import { FiDollarSign, FiShoppingCart, FiUsers, FiTrendingUp, FiArrowRight, FiActivity, FiPackage, FiCreditCard } from "react-icons/fi";
import { Link } from "react-router-dom";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const ORDER_API = `${API_URL}/api/orders`;

const COLORS = ["#111827", "#3b82f6", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#6366f1"];

const Reports = () => {
    const [loading, setLoading] = useState(true);
    const [rawOrders, setRawOrders] = useState([]);
    const [revenueTrend, setRevenueTrend] = useState([]);
    const [paymentDistribution, setPaymentDistribution] = useState([]);
    const [categoryDistribution, setCategoryDistribution] = useState([]);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                setLoading(true);
                const [orderRes, productRes] = await Promise.all([
                    axios.get(ORDER_API),
                    axios.get(`${API_URL}/api/products`)
                ]);

                const orders = orderRes.data || [];
                const products = productRes.data || [];
                
                setRawOrders(orders);
                processRevenueTrend(orders);
                processPaymentMethods(orders);
                processCategoryDistribution(products);
            } catch (err) {
                console.error("Error fetching analytical data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, []);

    const parseDate = (d) => {
        if (!d) return new Date();
        if (d._seconds) return new Date(d._seconds * 1000);
        return new Date(d);
    };

    const processRevenueTrend = (orders) => {
        const dailyRev = {};
        orders.forEach(o => {
            const date = parseDate(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dailyRev[date] = (dailyRev[date] || 0) + (Number(o.totalAmount) || 0);
        });
        const trend = Object.keys(dailyRev).map(date => ({ date, revenue: dailyRev[date] })).slice(-15);
        setRevenueTrend(trend);
    };

    const processPaymentMethods = (orders) => {
        const methods = {};
        orders.forEach(o => {
            const m = o.paymentMethod || "COD";
            methods[m] = (methods[m] || 0) + 1;
        });
        setPaymentDistribution(Object.keys(methods).map(m => ({ name: m, value: methods[m] })));
    };

    const processCategoryDistribution = (products) => {
        const counts = {};
        products.forEach(p => {
            const cat = p.category || "Uncategorized";
            counts[cat] = (counts[cat] || 0) + 1;
        });
        const dist = Object.keys(counts).map(name => ({ name, value: counts[name] }));
        setCategoryDistribution(dist.sort((a,b) => b.value - a.value).slice(0, 6));
    };

    if (loading) return <div className="reports-loading">Analyzing Store Performance...</div>;

    const totalRevenue = rawOrders.reduce((a,c) => a + (Number(c.totalAmount) || 0), 0);
    const pendingOrders = rawOrders.filter(o => o.status === 'pending').length;
    const completedOrders = rawOrders.filter(o => o.status === 'delivered').length;

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                   <h2 style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><FiActivity /> Analytical Hub</h2>
                   <p>Access categorized exports and deep-dive reporting modules.</p>
                </div>
                <div className="dashboard-badges">
                    <span className="badge-live">Data Hub</span>
                </div>
            </div>

            {/* Navigation Hub Tiles – 4 Reports */}
            <div className="reports-hub-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                <Link to="/reports/users" className="hub-card">
                    <div className="hub-icon" style={{ background: '#f0f9ff', color: '#0369a1' }}><FiUsers /></div>
                    <div className="hub-info">
                        <h4>User Reports</h4>
                        <p>Analytics & Growth</p>
                    </div>
                </Link>
                <Link to="/reports/stock" className="hub-card">
                    <div className="hub-icon" style={{ background: '#fef9c3', color: '#ca8a04' }}><FiPackage /></div>
                    <div className="hub-info">
                        <h4>Stock Reports</h4>
                        <p>Inventory &amp; alerts</p>
                    </div>
                </Link>
                <Link to="/reports/payments" className="hub-card">
                    <div className="hub-icon" style={{ background: '#ecfdf5', color: '#10b981' }}><FiCreditCard /></div>
                    <div className="hub-info">
                        <h4>Payment Reports</h4>
                        <p>Methods &amp; breakdown</p>
                    </div>
                </Link>
                <Link to="/reports/orders" className="hub-card">
                    <div className="hub-icon" style={{ background: '#f8fafc', color: '#111827' }}><FiShoppingCart /></div>
                    <div className="hub-info">
                        <h4>Order Reports</h4>
                        <p>Track &amp; export orders</p>
                    </div>
                </Link>
            </div>
            
            <div className="info-box-premium" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '30px', background: 'white' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FiTrendingUp style={{ color: '#A61F4D' }} /> Welcome to the Analytical Hub
                </h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#64748b', lineHeight: '1.6' }}>
                    Select a category from the grid above to view detailed metrics, generate reports, and export CSV data for your store. 
                    Each module provides granular filters and real-time visualization for its respective domain.
                </p>
            </div>
        </div>
    );
};

export default Reports;
