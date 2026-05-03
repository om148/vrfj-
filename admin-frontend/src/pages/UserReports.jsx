import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";
import { FiUsers, FiPieChart, FiBarChart, FiTable, FiDownload } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const COLORS = ["#111827", "#374151", "#4b5563", "#6b7280", "#9ca3af", "#d1d5db", "#e5e7eb"];

const UserReports = () => {
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState([]);
    const [roleData, setRoleData] = useState([]);
    const [growthData, setGrowthData] = useState([]);

    const parseDate = (d) => {
        if (!d) return null;
        if (typeof d.toDate === "function") return d.toDate();
        if (d._seconds) return new Date(d._seconds * 1000);
        if (d.seconds) return new Date(d.seconds * 1000);
        return new Date(d);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API_URL}/api/users`);
                const allUsers = res.data || [];
                // Filter out admin users
                const users = allUsers.filter(u => (u.role || "").toLowerCase() !== "admin");
                setUserData(users);

                // Process Roles
                const roleCount = {};
                users.forEach(user => {
                    const role = user.role || 'User';
                    roleCount[role] = (roleCount[role] || 0) + 1;
                });
                setRoleData(Object.keys(roleCount).map(key => ({ name: key, count: roleCount[key] })));

                // Process Growth
                const growth = {};
                users.forEach(user => {
                    const date = parseDate(user.createdAt || user.metadata?.creationTime);
                    if (date && !isNaN(date)) {
                        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
                        growth[month] = (growth[month] || 0) + 1;
                    }
                });
                const sortedGrowth = Object.keys(growth).sort().map(month => ({
                    month,
                    count: growth[month]
                }));
                setGrowthData(sortedGrowth);

            } catch (err) {
                console.error("Error fetching user report data:", err);
                toast.error("Failed to load user data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const convertToCSV = (data) => {
        if (!data || data.length === 0) return "";
        const headers = ["Name", "Email", "Phone", "Created At"];
        const rows = [headers.join(",")];
        
        data.forEach(user => {
            const date = parseDate(user.createdAt || user.metadata?.creationTime);
            const dateStr = date && !isNaN(date) ? date.toISOString().split('T')[0] : "N/A";
            const row = [
                `"${user.name || 'N/A'}"`,
                `"${user.email || 'N/A'}"`,
                `"${user.phone || 'N/A'}"`,
                `"${dateStr}"`
            ];
            rows.push(row.join(","));
        });
        return rows.join("\r\n");
    };

    const downloadCsv = () => {
        if (userData.length === 0) return toast.warning("No data for export.");
        const csvString = convertToCSV(userData);
        const blob = new Blob([csvString], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `user-report-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        toast.success("User report exported successfully");
    };

    if (loading) return <div className="reports-loading">Loading user analytics...</div>;

    const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');
    const newUsersThisMonth = growthData.find(g => g.month === currentMonth)?.count || 0;
    const adminCount = roleData.find(r => r.name.toLowerCase() === 'admin')?.count || 0;

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                   <h2><FiUsers style={{ marginRight: '10px' }} /> User Reports</h2>
                   <p>Comprehensive analysis of user registrations and roles.</p>
                </div>
                <button onClick={downloadCsv} className="btn-download">
                    <FiDownload /> Export Users List
                </button>
            </div>

            <div className="header-stats-row" style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div className="stat-pilled" style={{ background: '#fff', padding: '25px', borderRadius: '0', border: '1px solid var(--border)', flex: 1, boxShadow: 'var(--panel-shadow)' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--gold)', textTransform: 'uppercase', display: 'block', marginBottom: '10px', letterSpacing: '0.1em' }}>Total Registered Users</span>
                    <span style={{ fontSize: '24px', fontWeight: '800', color: '#111827' }}>{userData.length}</span>
                </div>
                <div className="stat-pilled" style={{ background: '#fff', padding: '25px', borderRadius: '0', border: '1px solid var(--border)', flex: 1, boxShadow: 'var(--panel-shadow)' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--gold)', textTransform: 'uppercase', display: 'block', marginBottom: '10px', letterSpacing: '0.1em' }}>New Users (This Month)</span>
                    <span style={{ fontSize: '24px', fontWeight: '800', color: '#111827' }}>{newUsersThisMonth}</span>
                </div>
            </div>

            <div className="chart-card tabular-card" style={{ marginTop: '20px', width: '100%', minHeight: 'auto' }}>
                <h3><FiTable /> Recent User Registrations</h3>
                <div className="reports-table-container">
                    <table className="reports-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Joined Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userData.slice(-10).reverse().map((user, index) => {
                                const date = parseDate(user.createdAt || user.metadata?.creationTime);
                                return (
                                    <tr key={index}>
                                        <td style={{ fontWeight: '700' }}>{user.name || 'N/A'}</td>
                                        <td>{user.email}</td>
                                        <td>{date && !isNaN(date) ? date.toLocaleDateString('en-IN') : 'N/A'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UserReports;
