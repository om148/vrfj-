import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiEdit2, FiType, FiImage, FiUpload } from "react-icons/fi";
import "../styles/pages/CategoryPages.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const API = `${API_URL}/api/categories`;

const EditCategory = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    
    const [categoryName, setCategoryName] = useState("");
    const [image, setImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (location.state) {
            setCategoryName(location.state.name || "");
            setImage(location.state.image || null);
        } else {
            const fetchCategory = async () => {
                try {
                    const res = await axios.get(API);
                    const category = res.data.find((c) => c.id === id);
                    if (category) {
                        setCategoryName(category.name);
                        setImage(category.image || null);
                    } else {
                        toast.error("Category not found");
                    }
                } catch (err) {
                    console.error(err);
                    toast.error("Failed to fetch category");
                }
            };
            fetchCategory();
        }
    }, [id, location.state]);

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

    // 🔹 EDIT CATEGORY
    const handleEditCategory = async (e) => {
        e.preventDefault();

        if (!categoryName.trim()) {
            toast.error("Category name is required");
            return;
        }

        setLoading(true);

        try {
            let imageUrl = image;
            if (imageFile) {
                imageUrl = await uploadImageToCloudinary(imageFile);
            }

            await axios.put(`${API}/${id}`, {
                name: categoryName.trim(),
                slug: categoryName.toLowerCase().trim().replace(/\s+/g, "-"),
                image: imageUrl
            });

            toast.success("Category updated successfully!");

            setTimeout(() => {
                navigate("/categories");
            }, 1000);

        } catch (err) {
            console.error("Edit category error:", err);
            const errorMsg = err.response?.data?.error || err.message || "Failed to update category";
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
                        <h2><FiEdit2 className="title-icon" /> Edit Category</h2>
                    </div>
                </div>

                <form onSubmit={handleEditCategory}>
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
                        <label><FiType /> Category Name</label>
                        <input
                            type="text"
                            value={categoryName}
                            onChange={(e) => setCategoryName(e.target.value)}
                            placeholder="Enter category"
                            autoFocus
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" disabled={loading} className="btn-save">
                            {loading ? "Processing..." : "Update Category"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditCategory;
