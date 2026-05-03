import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiBox, FiDownload, FiSearch, FiFilter, FiAlertTriangle } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/reports.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const StockReports = () => {
    const [loading, setLoading] = useState(true);
    const [rawProducts, setRawProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [filters, setFilters] = useState({
        search: "",
        category: "all",
        lowStockOnly: false
    });

    const LOW_STOCK_THRESHOLD = 5;

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/api/products`);
            setRawProducts(res.data || []);
            setFilteredProducts(res.data || []);
        } catch (err) {
            console.error("Error fetching stock report:", err);
            toast.error("Failed to load inventory data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let updated = [...rawProducts];

        if (filters.search) {
            const s = filters.search.toLowerCase();
            updated = updated.filter(p => 
                p.name?.toLowerCase().includes(s) || 
                p.id?.toLowerCase().includes(s)
            );
        }

        if (filters.category !== "all") {
            updated = updated.filter(p => p.category === filters.category);
        }

        if (filters.lowStockOnly) {
            updated = updated.filter(p => (Number(p.stock) || 0) <= LOW_STOCK_THRESHOLD);
        }

        setFilteredProducts(updated);
    }, [filters, rawProducts]);

    const handleFilterChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFilters(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : value 
        }));
    };

    const convertToCSV = (array) => {
        if (!Array.isArray(array) || array.length === 0) return "";
        const headers = ["Product_Name", "Category", "Current_Stock", "Price", "Status"];
        const rows = [headers.join(",")];
        array.forEach(p => {
            const stock = Number(p.stock) || 0;
            const values = [
                p.name || "-",
                p.category || "-",
                stock,
                p.price || 0,
                stock <= LOW_STOCK_THRESHOLD ? "LOW STOCK" : "IN STOCK"
            ].map(v => `"${String(v).replace(/"/g, '""')}"`);
            rows.push(values.join(","));
        });
        return rows.join("\r\n");
    };

    const downloadCsv = () => {
        if (filteredProducts.length === 0) return toast.warning("No data for export.");
        const csvString = convertToCSV(filteredProducts);
        const blob = new Blob([csvString], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `stock-report-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        toast.success("Stock report exported!");
    };

    if (loading) return <div className="reports-loading">Loading inventory data...</div>;

    const categories = [...new Set(rawProducts.map(p => p.category))];
    const lowStockCount = rawProducts.filter(p => (Number(p.stock) || 0) <= LOW_STOCK_THRESHOLD).length;

    return (
        <div className="reports-container">
            <div className="reports-header-flex">
                <div>
                  <h2><FiBox style={{ marginRight: '10px' }} /> Stock Reports</h2>
                  <p>Real-time inventory status and low-stock alerts.</p>
                </div>
                <button onClick={downloadCsv} className="btn-download">
                   <FiDownload /> Export CSV
                </button>
            </div>

            <div className="header-stats-row" style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div className="stat-pilled" style={{ background: '#fff', padding: '15px 25px', borderRadius: '4px', border: '1px solid #e5e7eb', flex: 1 }}>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Total Items</span>
                    <span style={{ fontSize: '20px', fontWeight: '800', color: '#111827' }}>{rawProducts.length}</span>
                </div>
                <div className="stat-pilled" style={{ background: '#fff', padding: '15px 25px', borderRadius: '4px', border: '#fee2e2 1px solid', flex: 1 }}>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: '#ef4444', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Low Stock Alert</span>
                    <span style={{ fontSize: '20px', fontWeight: '800', color: '#b91c1c' }}>{lowStockCount} Products</span>
                </div>
            </div>

            <div className="filter-bar-reports" style={{ borderRadius: '4px', padding: '15px 20px' }}>
                <div className="filter-group">
                    <label><FiSearch /> Search:</label>
                    <input name="search" placeholder="Product name..." value={filters.search} onChange={handleFilterChange} />
                </div>
                <div className="filter-group">
                    <label><FiFilter /> Category:</label>
                    <select name="category" value={filters.category} onChange={handleFilterChange}>
                        <option value="all">All Categories</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="filter-group" style={{ marginLeft: '10px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: filters.lowStockOnly ? '#ef4444' : 'inherit' }}>
                        <input type="checkbox" name="lowStockOnly" checked={filters.lowStockOnly} onChange={handleFilterChange} />
                        Low Stock Only
                    </label>
                </div>
            </div>

            <div className="chart-card tabular-card" style={{ width: '100%', minHeight: 'auto' }}>
                <h3>Inventory Detail List ({filteredProducts.length})</h3>
                <div className="reports-table-container">
                    <table className="reports-table">
                        <thead>
                            <tr>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Stock Quantity</th>
                                <th>Unit Price</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((p, idx) => {
                                const stock = Number(p.stock) || 0;
                                const isLow = stock <= LOW_STOCK_THRESHOLD;
                                return (
                                    <tr key={idx} style={{ background: isLow ? '#fff5f5' : 'transparent' }}>
                                        <td style={{ fontWeight: '700' }}>{p.name}</td>
                                        <td>{p.category}</td>
                                        <td style={{ fontWeight: '800', color: isLow ? '#ef4444' : '#111' }}>
                                            {stock} {isLow && <FiAlertTriangle style={{ marginLeft: '5px' }} title="Low Stock!" />}
                                        </td>
                                        <td>₹{Number(p.price || 0).toLocaleString()}</td>
                                        <td>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '4px',
                                                fontSize: '10px',
                                                fontWeight: '800',
                                                background: isLow ? '#ef4444' : '#111',
                                                color: '#fff'
                                            }}>
                                                {isLow ? "LOW STOCK" : "IN STOCK"}
                                            </span>
                                        </td>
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

export default StockReports;
