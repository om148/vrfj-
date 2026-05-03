import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import { toast } from "react-toastify";
import { FiShoppingCart, FiHeart, FiArrowRight, FiTrash2 } from "react-icons/fi";
import { FaTrash } from "react-icons/fa";
import "../../styles/pages/Wishlist.css";

function Wishlist() {
    const { wishlist, removeFromWishlist, loading } = useWishlist();
    const { addToCart, cart } = useCart();
    const navigate = useNavigate();

    if (loading) return <h3 className="loading">Loading Wishlist...</h3>;

    const handleAddToCart = (product) => {
        if (product.stock <= 0) {
            toast.error("Sorry, this product is currently out of stock.");
            return;
        }
        const existing = cart.find((item) => item.id === product.id);
        if (existing && existing.quantity >= product.stock) {
            toast.error(`Stock is only ${product.stock} items left. You cannot add more.`);
            return;
        }
        addToCart(product);
        toast.success(`${product.name} added to cart!`);
    };

    return (
        <div className="wishlist-container">
            <h2>My Wishlist</h2>
            {wishlist.length === 0 ? (
                <div className="empty-wishlist">
                    <FiHeart size={80} color="#e2e8f0" />
                    <p>Your wishlist is currently empty.</p>
                    <button onClick={() => navigate("/")} className="btn-shop-now">
                        Discover Jewellery <FiArrowRight />
                    </button>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {wishlist.map((item) => (
                        <div key={item.id} className="wishlist-card">
                            <div
                                className="wishlist-image-container"
                                onClick={() => navigate(`/product/${item.id}`)}
                            >
                                <img src={item.image || "/placeholder.png"} alt={item.name} />
                            </div>
                            <div className="wishlist-info">
                                <h4 onClick={() => navigate(`/product/${item.id}`)}>{item.name}</h4>
                                <p className="price">₹ {item.price}</p>
                                <p className={item.stock > 0 ? "in-stock" : "out-of-stock"}>
                                    {item.stock > 0 ? "In Stock" : "Out of Stock"}
                                </p>
                                <div className="wishlist-actions">
                                    <button
                                        className="btn-add-to-cart"
                                        onClick={() => handleAddToCart(item)}
                                        disabled={item.stock <= 0}
                                    >
                                        <FiShoppingCart /> Add
                                    </button>
                                    <button
                                        className="btn-remove-wishlist"
                                        onClick={() => {
                                            removeFromWishlist(item.id);
                                            toast.info("Removed from Wishlist");
                                        }}
                                        title="Remove from wishlist"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', minWidth: '20px', minHeight: '20px' }}>
                                            <polyline points="3 6 5 6 21 6" stroke="#dc2626"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#dc2626"></path>
                                            <line x1="10" y1="11" x2="10" y2="17" stroke="#dc2626"></line>
                                            <line x1="14" y1="11" x2="14" y2="17" stroke="#dc2626"></line>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Wishlist;
