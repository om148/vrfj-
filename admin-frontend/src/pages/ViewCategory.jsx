import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FiTag,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle,
  FiSearch,
  FiArrowLeft
} from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/CategoryPages.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const API = `${API_URL}/api/categories`;

const ViewCategory = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API);
      setCategories(res.data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      toast.success(`Category deleted successfully`);
      setCategories(prev => prev.filter(cat => (cat.id || cat._id) !== id));
    } catch (error) {
      console.error("Delete Error:", error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Failed to delete category";
      toast.error(errorMsg);
    }
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="category-container">
      <div className="category-card">
        <div className="card-header">
          <div className="header-left">
             <button className="btn-back" onClick={() => navigate(-1)} title="Go Back">
              <FiArrowLeft />
            </button>
            <h2><FiTag className="title-icon" /> All Categories <span className="count-badge">{filteredCategories.length}</span></h2>
          </div>
          <button
            className="btn-add-category"
            onClick={() => navigate("/add-category")}
          >
            <FiPlus /> Add Category
          </button>
        </div>



        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-item search">
            <FiSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search categories..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="minimal-input"
            />
          </div>
        </div>

        {loading ? (
          <p className="loading">Loading categories...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '100px' }}>Image</th>
                  <th>Category Name</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((cat) => (
                    <tr key={cat.id || cat._id}>
                      <td className="img-cell">
                        {cat.image 
                          ? <img src={cat.image} alt={cat.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} />
                          : <div className="img-placeholder-small">No Img</div>
                        }
                      </td>
                      <td className="name-cell">
                         <span className="category-name-text">{cat.name}</span>
                      </td>
                      <td className="actions-cell text-right">
                        <button
                          className="btn-edit-small"
                          onClick={() => navigate(`/edit-category/${cat.id || cat._id}`, { state: cat })}
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          className="btn-delete-small"
                          onClick={() => handleDeleteCategory(cat.id || cat._id)}
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="no-data">No categories found matching your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewCategory;

