/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiEdit, FiAward, FiUpload, FiImage } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/common.css";

const Occasions = () => {
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingOccasion, setEditingOccasion] = useState(null);
  
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    image: "",
    description: ""
  });

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const fetchOccasions = async () => {
    try {
      const res = await fetch(`${API_URL}/api/occasions`);
      const data = await res.json();
      setOccasions(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch occasions");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOccasions();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const uploadImageToCloudinary = async (file) => {
    try {
      const signatureResponse = await fetch(`${API_URL}/api/upload/signature`);
      const { timestamp, signature, cloud_name, api_key } = await signatureResponse.json();

      const cloudinaryFormData = new FormData();
      cloudinaryFormData.append("file", file);
      cloudinaryFormData.append("api_key", api_key);
      cloudinaryFormData.append("timestamp", timestamp);
      cloudinaryFormData.append("signature", signature);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`, {
        method: "POST",
        body: cloudinaryFormData
      });

      if (!response.ok) throw new Error("Image upload failed");
      const data = await response.json();
      return data.secure_url;
    } catch (err) {
      throw new Error("Failed to upload image: " + err.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "name" && !editingOccasion) {
      const slug = value.toLowerCase().replace(/\s+/g, "-");
      setFormData({ ...formData, [name]: value, slug });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    try {
      let finalImageUrl = formData.image;
      if (imageFile) {
        finalImageUrl = await uploadImageToCloudinary(imageFile);
      }

      const method = editingOccasion ? "PUT" : "POST";
      const url = editingOccasion 
        ? `${API_URL}/api/occasions/${editingOccasion.id}` 
        : `${API_URL}/api/occasions`;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, image: finalImageUrl })
      });

      if (res.ok) {
        toast.success(editingOccasion ? "Occasion updated" : "Occasion added");
        setShowAddModal(false);
        setEditingOccasion(null);
        setImagePreview(null);
        setImageFile(null);
        setFormData({ name: "", slug: "", image: "", description: "" });
        fetchOccasions();
      }
    } catch (error) {
      toast.error("Operation failed: " + error.message);
    } finally {
      setBtnLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this occasion?")) {
      try {
        await fetch(`${API_URL}/api/occasions/${id}`, { method: "DELETE" });
        toast.success("Occasion deleted");
        fetchOccasions();
      } catch (error) {
        console.error(error);
        toast.error("Delete failed");
      }
    }
  };

  const openEdit = (occ) => {
    setEditingOccasion(occ);
    setImagePreview(occ.image || null);
    setImageFile(null);
    setFormData({
      name: occ.name,
      slug: occ.slug,
      image: occ.image || "",
      description: occ.description || ""
    });
    setShowAddModal(true);
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="header-title">
          <FiAward className="header-icon" />
          <h1>Occasions</h1>
        </div>
        <button className="add-btn" onClick={() => { 
          setEditingOccasion(null); 
          setImagePreview(null);
          setImageFile(null);
          setFormData({ name: "", slug: "", image: "", description: "" });
          setShowAddModal(true); 
        }}>
          <FiPlus /> Add Occasion
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="occ-grid">
          {occasions.map(occ => (
            <div key={occ.id} className="occ-card">
              <img src={occ.image || "https://via.placeholder.com/200?text=No+Image"} alt={occ.name} />
              <div className="occ-info">
                <h3>{occ.name}</h3>
                <p>{occ.slug}</p>
                <div className="occ-actions">
                  <button onClick={() => openEdit(occ)} className="edit-btn"><FiEdit /></button>
                  <button onClick={() => handleDelete(occ.id)} className="delete-btn"><FiTrash2 /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{editingOccasion ? "Edit Occasion" : "Add New Occasion"}</h2>
            <form onSubmit={handleSubmit}>
              
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label>Occasion Image</label>
                <div className="upload-box-mini" style={{ 
                  border: '2px dashed #ddd', 
                  borderRadius: '10px', 
                  height: '150px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  position: 'relative',
                  background: '#f9f9f9'
                }}>
                   {imagePreview ? (
                     <img src={imagePreview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="preview" />
                   ) : (
                     <div style={{ textAlign: 'center', color: '#888' }}>
                        <FiUpload style={{ fontSize: '24px' }} />
                        <p style={{ margin: '5px 0 0', fontSize: '13px' }}>Upload Image</p>
                     </div>
                   )}
                   <input type="file" hidden accept="image/*" onChange={handleImageChange} id="occ-file" />
                   <label htmlFor="occ-file" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, cursor: 'pointer' }}></label>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="occ-name">Name</label>
                <input id="occ-name" name="name" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="occ-slug">Slug</label>
                <input id="occ-slug" name="slug" value={formData.slug} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="occ-desc">Description</label>
                <textarea id="occ-desc" name="description" value={formData.description} onChange={handleInputChange} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="submit-btn" disabled={btnLoading}>
                   {btnLoading ? "Uploading..." : (editingOccasion ? "Update" : "Create")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Occasions;
