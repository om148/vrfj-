import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiPlus, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import axios from "axios";
import "../styles/pages/AddProduct.css";

const AddProduct = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const editProduct = location.state?.product || null;

  const [loading, setLoading] = useState(false);
  
  // Image States
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(editProduct?.image || null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState(editProduct?.images || []);

  // Data States
  const [categories, setCategories] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  
  const [formData, setFormData] = useState({
    name: editProduct?.name || "",
    category: editProduct?.category || "",
    subcategory: editProduct?.subcategory || "",
    occasion: editProduct?.occasion || "",
    price: editProduct?.price !== undefined ? editProduct.price : "",
    stock: editProduct?.stock !== undefined ? editProduct.stock : "",
    description: editProduct?.description || "",
    status: editProduct?.status || "active",
    isTrending: editProduct?.isTrending || false
  });

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
        const [catRes, prodRes] = await Promise.all([
          axios.get(`${API_URL}/api/categories`),
          axios.get(`${API_URL}/api/products`)
        ]);
        const allProducts = prodRes.data || [];
        
        // Use exact name for categories
        setCategories(catRes.data || []);
        
        // Get unique subcategories and occasions from existing products
        const uniqueSubs = [...new Set(allProducts.map(p => p.subcategory).filter(Boolean))].sort();
        const uniqueOccs = [...new Set(allProducts.map(p => p.occasion).filter(Boolean))].sort();
        
        setSubcategories(uniqueSubs);
        setOccasions(uniqueOccs);
      } catch (err) {
        console.error("Master data error:", err);
      }
    };
    fetchMasterData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };



  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImageFile(file);
      setMainImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    setGalleryFiles(prev => [...prev, ...files]);
    const previews = files.map(f => URL.createObjectURL(f));
    setGalleryPreviews(prev => [...prev, ...previews]);
  };

  const removeGalleryImage = (index) => {
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.price || !formData.stock) {
      return toast.warning("Please fill required fields");
    }

    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      let imageUrl = editProduct?.image || "";
      if (mainImageFile) {
        const sigRes = await fetch(`${API_URL}/api/upload/signature`);
        const { timestamp, signature, cloud_name, api_key } = await sigRes.json();
        const cloudData = new FormData();
        cloudData.append("file", mainImageFile);
        cloudData.append("api_key", api_key);
        cloudData.append("timestamp", timestamp);
        cloudData.append("signature", signature);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`, { method: "POST", body: cloudData });
        const data = await res.json();
        imageUrl = data.secure_url;
      }

      let galleryUrls = galleryPreviews.filter(p => !p.startsWith('blob:'));
      if (galleryFiles.length > 0) {
        const sigRes = await fetch(`${API_URL}/api/upload/signature`);
        const { timestamp, signature, cloud_name, api_key } = await sigRes.json();
        for (const file of galleryFiles) {
          const cloudData = new FormData();
          cloudData.append("file", file);
          cloudData.append("api_key", api_key);
          cloudData.append("timestamp", timestamp);
          cloudData.append("signature", signature);
          const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`, { method: "POST", body: cloudData });
          const data = await res.json();
          galleryUrls.push(data.secure_url);
        }
      }

      const endpoint = editProduct ? `${API_URL}/api/products/${editProduct.id}` : `${API_URL}/api/products`;
      const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock), image: imageUrl, images: galleryUrls };

      if (editProduct) {
        await axios.put(endpoint, payload);
        toast.success("Product Updated!");
      } else {
        await axios.post(endpoint, payload);
        toast.success("Product Added!");
      }
      navigate("/products");
    } catch (err) {
      toast.error("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-form-container">
      <div className="header-bar">
        <h1>{editProduct ? "Edit Product" : "Add Product"}</h1>
        <Link to="/products" className="back-btn"><FiArrowLeft /> Cancel</Link>
      </div>

      <div className="form-wrapper">
        <form onSubmit={handleSubmit} className="form-split">
          <div className="form-left-col">
            <div className="field-row">
              <label htmlFor="p-name">Product Name <span className="req">*</span></label>
              <div className="field-input">
                <input id="p-name" name="name" value={formData.name} onChange={handleInputChange} placeholder="Product name" required />
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field-row">
                <label htmlFor="p-cat">Category <span className="req">*</span></label>
                <div className="field-input">
                  <input list="cat-list" id="p-cat" name="category" value={formData.category} onChange={handleInputChange} placeholder="Category..." required />
                  <datalist id="cat-list">
                    {categories.map(c => <option key={c._id || c.id} value={c.name} />)}
                  </datalist>
                </div>
              </div>
              <div className="field-row">
                <label htmlFor="p-sub">Category Type</label>
                <div className="field-input">
                  <input list="sub-list" id="p-sub" name="subcategory" value={formData.subcategory} onChange={handleInputChange} placeholder="Type..." />
                  <datalist id="sub-list">
                    {subcategories.map((s, i) => <option key={i} value={s} />)}
                  </datalist>
                </div>
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field-row">
                <label htmlFor="p-occ">Occasion</label>
                <div className="field-input">
                  <input list="occ-list" id="p-occ" name="occasion" value={formData.occasion} onChange={handleInputChange} placeholder="Occasion..." />
                  <datalist id="occ-list">
                    {occasions.map((o, i) => <option key={i} value={o} />)}
                  </datalist>
                </div>
              </div>
              <div className="field-row">
                <label htmlFor="p-status">Status</label>
                <div className="field-input">
                  <select name="status" value={formData.status} onChange={handleInputChange} className="compact-select">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field-row">
                <label htmlFor="p-price">Price (₹) <span className="req">*</span></label>
                <div className="field-input">
                  <input id="p-price" type="number" name="price" value={formData.price} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="field-row">
                <label htmlFor="p-stock">Stock <span className="req">*</span></label>
                <div className="field-input">
                  <input id="p-stock" type="number" name="stock" value={formData.stock} onChange={handleInputChange} required />
                </div>
              </div>
            </div>

            <div className="field-row">
              <label htmlFor="p-desc">Description</label>
              <div className="field-input">
                <textarea id="p-desc" name="description" value={formData.description} onChange={handleInputChange} placeholder="Details..." rows="3" />
              </div>
            </div>

            <div className="field-row">
              <label className="checkbox-wrap">
                <input type="checkbox" name="isTrending" checked={formData.isTrending} onChange={handleInputChange} />
                <span>Show in Trending Collection</span>
              </label>
            </div>
          </div>

          <div className="form-right-col">
            <div className="media-section-header">
              <h3>Media Assets</h3>
              <p>Upload product showcase images</p>
            </div>

            <div className="field-row">
              <label>Thumbnail Image <span className="req">*</span></label>
              <div className="upload-container main-upload">
                <input type="file" onChange={handleMainImageChange} className="compact-file-input" />
                {mainImagePreview ? (
                  <div className="main-preview-compact">
                    <img src={mainImagePreview} alt="Thumb" />
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <span>No image selected</span>
                  </div>
                )}
              </div>
            </div>

            <div className="field-row">
              <label>Gallery (Up to 4 images)</label>
              <div className="upload-container gallery-upload">
                <input type="file" multiple onChange={handleGalleryChange} className="compact-file-input" />
                <div className="gallery-previews-compact">
                  {galleryPreviews.map((p, idx) => (
                    <div key={idx} className="gallery-item-mini">
                      <img src={p} alt="G" />
                      <button type="button" onClick={() => removeGalleryImage(idx)} className="mini-remove"><FiX /></button>
                    </div>
                  ))}
                  {galleryPreviews.length === 0 && (
                    <div className="gallery-placeholder">
                      <span>Empty Gallery</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="submit-section-compact">
              <button type="submit" className="primary-submit-btn" disabled={loading}>
                {loading ? "Processing..." : (editProduct ? "Update Product" : "Save Product")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;