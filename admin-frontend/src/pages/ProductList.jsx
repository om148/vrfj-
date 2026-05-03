import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiEdit2, FiTrash2, FiPlus, FiArrowLeft, FiSearch, FiList, FiRefreshCw, FiStar } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/Product.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
const API = `${API_BASE}/api/products`;

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Filter State
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    occasion: "all",
    trending: "all",
    status: "all"
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API);
      setProducts(res.data || []);
    } catch (err) {
      console.error("Fetch error", err);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`${API}/${id}`);
      toast.success("Product deleted successfully");
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      toast.error("Failed to delete product");
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      await axios.put(`${API}/${id}`, { status: newStatus });
      setProducts(products.map(p => p.id === id ? { ...p, status: newStatus } : p));
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleTrendingChange = async (id, currentTrending) => {
    const newTrending = !currentTrending;
    try {
      await axios.put(`${API}/${id}`, { isTrending: newTrending });
      setProducts(products.map(p => p.id === id ? { ...p, isTrending: newTrending } : p));
      toast.success(newTrending ? "Added to Trending" : "Removed from Trending");
    } catch (err) {
      toast.error("Failed to update trending");
    }
  };

  const handleEdit = (product) => {
    navigate("/add-product", { state: { product } });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: "",
      category: "all",
      occasion: "all",
      trending: "all",
      status: "all"
    });
  };

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort();
  const occasions = [...new Set(products.map(p => p.occasion).filter(Boolean))].sort();

  const filteredProducts = products.filter(product => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const match = (product.name && product.name.toLowerCase().includes(q)) ||
                    (product.category && product.category.toLowerCase().includes(q));
      if (!match) return false;
    }
    if (filters.category !== "all" && product.category !== filters.category) return false;
    if (filters.occasion !== "all" && product.occasion !== filters.occasion) return false;
    if (filters.status !== "all" && product.status !== filters.status) return false;
    if (filters.trending !== "all") {
        const isTrend = filters.trending === "yes";
        if (product.isTrending !== isTrend) return false;
    }
    return true;
  });

  if (loading) return <div className="card"><p className="loading">Loading products...</p></div>;

  return (
    <div className="product-list-page">
      <div className="product-header">
        <div className="header-left">
          <button className="btn-back-minimal" onClick={() => navigate('/')}><FiArrowLeft /></button>
          <h1>PRODUCT LIST <span className="count-badge-premium">{filteredProducts.length}</span></h1>
        </div>
        <div className="header-actions">
          <button className="btn-view-categories" onClick={() => navigate('/categories')}><FiList /> VIEW CATEGORIES</button>
          <button className="btn-add-product" onClick={() => navigate('/add-product')}><FiPlus /> ADD PRODUCT</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-row-single">
          <div className="filter-item search">
            <FiSearch className="search-icon" />
            <input name="search" placeholder="Search..." value={filters.search} onChange={handleFilterChange} className="minimal-input" />
          </div>
          <div className="filter-item">
            <select name="category" value={filters.category} onChange={handleFilterChange} className="minimal-select">
              <option value="all">Category</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="filter-item">
            <select name="occasion" value={filters.occasion} onChange={handleFilterChange} className="minimal-select">
              <option value="all">Occasion</option>
              {occasions.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div className="filter-item">
            <select name="trending" value={filters.trending} onChange={handleFilterChange} className="minimal-select">
              <option value="all">Trending</option>
              <option value="yes">Trending</option>
              <option value="no">Normal</option>
            </select>
          </div>
          <div className="filter-item">
            <select name="status" value={filters.status} onChange={handleFilterChange} className="minimal-select">
              <option value="all">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <button onClick={handleClearFilters} className="btn-reset" title="Reset Filters"><FiRefreshCw /></button>
        </div>
      </div>

      <div className="table-container-minimal">
        <table className="minimal-table">
          <thead>
            <tr>
              <th>IMAGE</th>
              <th>NAME</th>
              <th>PRICE</th>
              <th>STOCK</th>
              <th>CATEGORY</th>
              <th>CATEGORY TYPE</th>
              <th>OCCASION</th>
              <th>TRENDING</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => (
              <tr key={p.id}>
                <td className="img-cell">
                  {p.image ? <img src={p.image} alt={p.name} crossOrigin="anonymous" referrerPolicy="no-referrer" /> : "No Image"}
                </td>
                <td className="name-cell">{p.name}</td>
                <td className="price-cell">₹{Number(p.price).toLocaleString()}</td>
                <td className="stock-cell">
                  <span className={`stock-badge ${p.stock > 0 ? 'in-stock' : 'out-stock'}`}>{p.stock || 0}</span>
                </td>
                <td className="category-cell" style={{ fontWeight: 600 }}>{p.category}</td>
                <td className="type-cell" style={{ fontSize: "12px", whiteSpace: "nowrap" }}>{p.subcategory || "-"}</td>
                <td className="occ-cell" style={{ fontSize: "12px", whiteSpace: "nowrap" }}>{p.occasion || "-"}</td>
                <td className="trending-cell">
                  <div onClick={() => handleTrendingChange(p.id, p.isTrending)} className="trending-star-box">
                    <FiStar 
                      className={`trending-star ${p.isTrending ? 'active' : ''}`}
                      fill={p.isTrending ? "#f1c40f" : "#eee"} 
                      color={p.isTrending ? "#f1c40f" : "#ccc"} 
                    />
                  </div>
                </td>
                <td className="status-cell">
                  <button 
                    className={`status-btn ${p.status === 'active' ? 'active' : 'inactive'}`} 
                    onClick={() => handleStatusChange(p.id, p.status)}
                  >
                    {p.status || 'active'}
                  </button>
                </td>
                <td className="actions-cell">
                  <div className="action-btns-row">
                    <button className="btn-edit-text" onClick={() => handleEdit(p)}>
                      <FiEdit2 size={12}/> Edit
                    </button>
                    <button className="btn-delete-text" onClick={() => handleDelete(p.id)}>
                      <FiTrash2 size={12}/> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductList;

