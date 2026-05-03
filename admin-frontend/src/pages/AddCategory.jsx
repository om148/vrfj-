import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlusCircle, FiType, FiList, FiArrowLeft, FiImage, FiUpload } from "react-icons/fi";
import "../styles/pages/CategoryPages.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const API = `${API_URL}/api/categories`;

const AddCategory = () => {
  const navigate = useNavigate();
  const [categoryName, setCategoryName] = useState("");
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImage(URL.createObjectURL(file));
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

  // 🔹 ADD CATEGORY
  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    setLoading(true);

    try {
      let imageUrl = "";
      if (imageFile) {
        imageUrl = await uploadImageToCloudinary(imageFile);
      }

      await axios.post(API, {
        name: categoryName.trim(),
        slug: categoryName.toLowerCase().trim().replace(/\s+/g, "-"),
        image: imageUrl
      });

      toast.success("Category added successfully!");
      setCategoryName("");
      setImage(null);
      setImageFile(null);

      setTimeout(() => {
        navigate("/categories");
      }, 1000);

    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || "Failed to add category";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="category-container">
      <div className="category-card">
        <div className="form-page-header">
          <div className="header-left">
            <button
              type="button"
              className="btn-back"
              onClick={() => navigate('/categories')}
              title="Back to Categories"
            >
              <FiArrowLeft />
            </button>
            <h2><FiPlusCircle className="title-icon" /> New Category</h2>
          </div>
        </div>

        <form onSubmit={handleAddCategory}>
          <div className="form-group">
            <label><FiImage /> Category Image</label>
            <div className="upload-container">
              <label className="upload-box">
                {image ? (
                  <img src={image} alt="preview" className="preview-img" />
                ) : (
                  <div className="upload-hint">
                    <FiUpload className="upload-icon" />
                    <p>Click to upload category image</p>
                    <span>Recommended: Square (1:1)</span>
                  </div>
                )}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                />
              </label>
              {image && (
                <button type="button" className="btn-change-img" onClick={() => { setImage(null); setImageFile(null); }}>
                  Remove & Change
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cat-name-input"><FiType /> Category Name</label>
            <div className="input-wrap">
              <input
                id="cat-name-input"
                name="categoryName"
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Enter category name"
                autoFocus
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={loading} className="btn-save">
              {loading ? "Processing..." : "Add Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategory;