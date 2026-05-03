import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import { FiPieChart, FiTable, FiTag, FiDownload, FiFileText } from "react-icons/fi";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { toast } from "react-toastify";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const COLORS = ["#111827", "#3b82f6", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#6366f1"];

const CategoryReports = () => {
    const [loading, setLoading] = useState(true);
    const [categoryData, setCategoryData] = useState([]);
    const [rawProducts, setRawProducts] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API_URL}/api/products`);
                const products = res.data || [];
                setRawProducts(products);

                const categoryCount = {};
                products.forEach(product => {
                    const category = product.category || 'Uncategorized';
                    categoryCount[category] = (categoryCount[category] || 0) + 1;
                });

                const formattedData = Object.keys(categoryCount).map(key => ({
                    name: key,
                    count: categoryCount[key],
                    percentage: ((categoryCount[key] / products.length) * 100).toFixed(1)
                }));

                setCategoryData(formattedData.sort((a,b) => b.count - a.count));
            } catch (err) {
                console.error("Error fetching category report data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const convertToCSV = (array) => {
        if (!Array.isArray(array) || array.length === 0) return "";
        const headers = ["Category Name", "Product Count", "Share Percentage"];
        const rows = [headers.join(",")];
        array.forEach(item => {
            const values = [item.name, item.count, `${item.percentage}%`].map(h => `"${String(h).replace(/"/g, '""')}"`);
            rows.push(values.join(","));
        });
        return rows.join("\r\n");
    };

    const downloadCsv = () => {
        if (categoryData.length === 0) return toast.warning("No data for export.");
        const csvString = convertToCSV(categoryData);
        const blob = new Blob([csvString], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `category-report-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        toast.success("CSV Downloaded successfully");
    };

    const downloadPdf = () => {
        if (categoryData.length === 0) return toast.warning("No data for export.");
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text("Category Inventory Report", 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
        
        const tableColumn = ["Category Name", "Product Count", "Share (%)"];
        const tableRows = categoryData.map(item => [item.name, item.count, `${item.percentage}%`]);

        doc.autoTable(tableColumn, tableRows, { startY: 40 });
        doc.save(`category-report-${new Date().toISOString().split('T')[0]}.pdf`);
        toast.success("PDF Downloaded successfully!");
    };

    if (loading) return <div className="reports-loading">Loading category analytics...</div>;

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                   <h2><FiTag style={{ marginRight: '10px' }} /> Category Reports</h2>
                   <p>Breakdown of products by categories in your inventory.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={downloadCsv} className="btn-download" style={{ background: '#111', color: '#fff' }}>
                        <FiDownload /> CSV
                    </button>
                    <button onClick={downloadPdf} className="btn-download">
                        <FiFileText /> PDF
                    </button>
                </div>
            </div>

            <div className="header-stats-row" style={{ display: 'flex', gap: '20px', marginBottom: '40px' }}>
                <div className="stat-card-premium" style={{ borderLeft: '4px solid #111827' }}>
                    <div className="stat-info">
                        <span className="stat-label">Total Products</span>
                        <span className="stat-value">{rawProducts.length}</span>
                        <span className="stat-sublabel">Unique Products</span>
                    </div>
                </div>
                <div className="stat-card-premium" style={{ borderLeft: '4px solid #3b82f6' }}>
                    <div className="stat-info">
                        <span className="stat-label">Total Categories</span>
                        <span className="stat-value">{categoryData.length}</span>
                        <span className="stat-sublabel">Defined Groups</span>
                    </div>
                </div>
                <div className="stat-card-premium" style={{ borderLeft: '4px solid #8b5cf6' }}>
                    <div className="stat-info">
                        <span className="stat-label">Largest Category</span>
                        <span className="stat-value" style={{ fontSize: '18px' }}>{categoryData[0]?.name || "-"}</span>
                        <span className="stat-sublabel">{categoryData[0]?.count || 0} Products</span>
                    </div>
                </div>
            </div>

            <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1.5fr', marginBottom: '40px', gap: '30px' }}>
                <div className="chart-card" style={{ background: '#fff', padding: '30px', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '800', borderBottom: '1px solid #f0f0f0', paddingBottom: '15px' }}><FiPieChart /> Category Distribution</h3>
                    <div className="chart-wrapper">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                            <PieChart>
                                <Pie 
                                    data={categoryData} 
                                    dataKey="count" 
                                    nameKey="name" 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius={60}
                                    outerRadius={90} 
                                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-card tabular-card" style={{ background: '#fff', padding: '30px', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '800', borderBottom: '1px solid #f0f0f0', paddingBottom: '15px' }}><FiTable /> Category Breakdown Table</h3>
                    <div className="reports-table-container">
                        <table className="reports-table">
                            <thead>
                                <tr>
                                    <th style={{ background: '#f8fafc', color: '#666' }}>Category Name</th>
                                    <th style={{ background: '#f8fafc', color: '#666' }}>Product Count</th>
                                    <th style={{ background: '#f8fafc', color: '#666' }}>Share (%)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categoryData.map((item, index) => (
                                    <tr key={index}>
                                        <td style={{ fontWeight: '700' }}>{item.name}</td>
                                        <td style={{ fontWeight: '700' }}>{item.count}</td>
                                        <td style={{ fontWeight: '700', color: '#3b82f6' }}>{item.percentage}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CategoryReports;

