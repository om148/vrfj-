import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { toast } from "react-toastify";
import { FiHeart, FiShoppingCart, FiSearch } from "react-icons/fi";
import "../styles/SearchPage.css";

function SearchPage() {
  const { query } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const selectedCategory = "";
  const selectedOccasion = "";
  const minPrice = "";
  const maxPrice = "";
  const sort = "";

  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    fetchProducts();
  }, [query, selectedCategory, selectedOccasion, minPrice, maxPrice, sort, fetchProducts]);

  const fetchFilters = useCallback(async () => {
    try {
      await Promise.all([
        axios.get(`${API}/api/categories`),
        axios.get(`${API}/api/products/occasions`)
      ]);
    } catch (err) {
      console.error("Failed to load filters", err);
    }
  }, [API]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      let url = `${API}/api/products/search?q=${encodeURIComponent(query)}`;
      if (selectedCategory) url += `&category=${encodeURIComponent(selectedCategory)}`;
      if (selectedOccasion) url += `&occasion=${encodeURIComponent(selectedOccasion)}`;
      if (minPrice) url += `&minPrice=${minPrice}`;
      if (maxPrice) url += `&maxPrice=${maxPrice}`;
      if (sort) url += `&sort=${sort}`;

      const res = await axios.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error("Search error", err);
    } finally {
      setLoading(false);
    }
  }, [API, query, selectedCategory, selectedOccasion, minPrice, maxPrice, sort]);



  const handleWishlistToggle = (product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.info("Removed from Wishlist");
    } else {
      addToWishlist(product);
      toast.success("Added to Wishlist");
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success("Added to Cart");
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <h1><FiSearch className="title-icon" /> Results for "{query}"</h1>
        <p>{products.length} {products.length === 1 ? 'product' : 'products'} found</p>
      </div>

      <div className="search-layout">
        {/* PRODUCTS GRID */}
        <main className="search-results full-width">
          {loading ? (
            <div className="loading-spinner">Loading...</div>
          ) : products.length > 0 ? (
            <div className="products-grid">
              {products.map((product) => (
                <div key={product.id} className="product-card">
                  <Link to={`/product/${product.id}`} className="product-img-wrapper">
                    <img src={product.image || "https://via.placeholder.com/300"} alt={product.name} />
                    {product.stock <= 0 && <span className="badge out-of-stock">Out of Stock</span>}
                  </Link>

                  <div className="product-info">
                    <h3 className="product-name" title={product.name}>{product.name}</h3>
                    <div className="product-price">
                      <span>₹{Number(product.price).toFixed(2)}</span>
                    </div>

                    <div className="product-actions">
                      <button
                        className={`action-btn heart-btn ${isInWishlist(product.id) ? 'active' : ''}`}
                        onClick={() => handleWishlistToggle(product)}
                      >
                        <FiHeart className={isInWishlist(product.id) ? 'active' : ''} style={{ fill: isInWishlist(product.id) ? '#ef4444' : 'transparent', color: isInWishlist(product.id) ? '#ef4444' : '#64748b' }} />
                      </button>
                      <button
                        className="action-btn cart-btn"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock <= 0}
                      >
                        <FiShoppingCart /> {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-products text-center">
              <h2>No products found</h2>
              <p>Try adjusting your search to find what you're looking for.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default SearchPage;
