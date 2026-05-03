import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useWishlist } from "../../context/WishlistContext";
import { toast } from "react-toastify";
import { 
  FiShoppingCart, 
  FiHeart, 
  FiStar, 
  FiCheckCircle, 
  FiShield, 
  FiTruck, 
  FiRotateCcw,
  FiAward,
  FiBox,
  FiShare2,
  FiX,
  FiPlus,
  FiMinus
} from "react-icons/fi";
import "../../styles/pages/ProductView.css";

function ProductView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { addToCart, cart } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [mainImage, setMainImage] = useState("");
    const [showAllReviews, setShowAllReviews] = useState(false); // ðŸ”¥ SEE ALL REVIEWS
    const [quantity, setQuantity] = useState(1);
    const [selectedSize, setSelectedSize] = useState("");

    // Feedback form states
    const [feedbackForm, setFeedbackForm] = useState({
        name: "",
        rating: 5,
        comment: ""
    });
    const [submittingFeedback, setSubmittingFeedback] = useState(false);



    const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

    useEffect(() => {
        // Scroll to top on load
        window.scrollTo(0, 0);

        const fetchProductData = async () => {
            try {
                setLoading(true);
                // 1. Fetch Product by ID (optimized endpoint - single read instead of scanning all)
                const res = await axios.get(`${API}/api/products/${id}`);
                const found = res.data;

                if (!found) {
                    setProduct(null);
                    setRelatedProducts([]);
                } else {
                    setProduct(found);
                    setMainImage(found.image || "/placeholder.png");

                    // 2. Fetch Reviews for this product
                    const reviewRes = await axios.get(`${API}/api/feedback?productId=${id}`);
                    setReviews(reviewRes.data);

                    // 3. Fetch Related Products (Robust fetching with Fallbacks)
                    try {
                        let relatedRes = await axios.get(`${API}/api/products?status=active&category=${encodeURIComponent(found.category)}`);
                        let related = relatedRes.data.filter(p => p.id !== id);

                        // Narrow down by subcategory/occasion if possible
                        const narrow = related.filter(p => p.subcategory === found.subcategory || p.occasion === found.occasion);
                        
                        // Use narrowed list if it has enough items, otherwise use category items, otherwise top products
                        if (narrow.length >= 3) {
                            setRelatedProducts(narrow.slice(0, 6));
                        } else if (related.length > 0) {
                            setRelatedProducts(related.slice(0, 6));
                        } else {
                            // Ultimate fallback: Any top products
                            const backupRes = await axios.get(`${API}/api/products?status=active&limit=6`);
                            setRelatedProducts(backupRes.data.filter(p => p.id !== id).slice(0, 6));
                        }
                    } catch (e) {
                         console.error("Related products fetch failed", e);
                         setRelatedProducts([]);
                    }
                }

            } catch (error) {
                console.error("Failed to load product details", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
    }, [id, API]);

    const handleAddToCart = () => {
        if (!product) return;

        if (product.stock <= 0) {
            toast.error("Sorry, this product is currently out of stock.");
            return;
        }

        if (!user) {
            toast.warning("Please login to add items to cart");
            navigate("/login");
            return;
        }

        const existing = cart.find((item) => item.id === product.id);
        if (existing && existing.quantity >= product.stock) {
            toast.error(`Stock is only ${product.stock} items left. You cannot add more.`);
            return;
        }

        if (product.sizes && product.sizes.length > 0 && !selectedSize) {
            toast.warning("Please select a size first");
            return;
        }

        const productWithDetails = { 
            ...product, 
            size: selectedSize || (product.sizes?.length > 0 ? "" : "Standard") 
        };

        addToCart(productWithDetails, quantity);
        toast.success(`${product.name} ${selectedSize ? `(Size: ${selectedSize})` : ''} added to cart!`);
        return true;
    };

    const isProductInWishlist = product ? isInWishlist(product.id) : false;

    const toggleWishlist = () => {
        if (!user) {
            toast.warning("Please login to manage your wishlist");
            navigate("/login");
            return;
        }

        if (isProductInWishlist) {
            removeFromWishlist(product.id);
            toast.info("Removed from Wishlist");
        } else {
            addToWishlist(product);
            toast.success("Added to Wishlist!");
        }
    };

    const handleFeedbackChange = (e) => {
        const { name, value } = e.target;
        setFeedbackForm({
            ...feedbackForm,
            [name]: value
        });
    };

    const handleRatingClick = (rating) => {
        setFeedbackForm({
            ...feedbackForm,
            rating: rating
        });
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();

        if (!feedbackForm.rating || !feedbackForm.comment.trim()) {
            toast.warning("Please provide both rating and comment");
            return;
        }

        try {
            setSubmittingFeedback(true);
            await axios.post(`${API}/api/feedback`, {
                name: feedbackForm.name || user?.email || "Anonymous",
                rating: Number(feedbackForm.rating),
                comment: feedbackForm.comment,
                productId: id,
                productName: product.name,
                productImage: product.image
            });

            toast.success("Thank you! Your feedback has been submitted for review.");
            setFeedbackForm({ name: "", rating: 5, comment: "" });

            // Refresh reviews after submission
            setTimeout(() => {
                const reviewRes = axios.get(`${API}/api/feedback?productId=${id}`);
                reviewRes.then(res => setReviews(res.data));
            }, 2000);
        } catch (error) {
            toast.error("Failed to submit feedback. Please try again.");
            console.error("Feedback submission error:", error);
        } finally {
            setSubmittingFeedback(false);
        }
    };

    if (loading) {
        return <div className="product-view-container"><h3>Loading Product...</h3></div>;
    }

    if (!product) {
        return <div className="product-view-container"><h3>Product not found.</h3></div>;
    }

    return (
        <div className="product-view-container">
            <div className="product-view-content">
                <div className="product-view-image">
                    <div className="main-image-wrap">
                        <img src={mainImage} alt={product.name} crossOrigin="anonymous" referrerPolicy="no-referrer" />
                    </div>
                    {product.images && product.images.length > 0 && (
                        <div className="product-gallery-thumbnails">
                            <img 
                                src={product.image || "/placeholder.png"} 
                                alt="Main" 
                                className={mainImage === product.image ? 'active' : ''} 
                                onClick={() => setMainImage(product.image)}
                                crossOrigin="anonymous" 
                                referrerPolicy="no-referrer"
                            />
                            {product.images.map((img, idx) => (
                                <img 
                                    key={idx} 
                                    src={img} 
                                    alt={`Gallery ${idx}`} 
                                    className={mainImage === img ? 'active' : ''} 
                                    onClick={() => setMainImage(img)}
                                    crossOrigin="anonymous" 
                                    referrerPolicy="no-referrer"
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="product-view-details">
                    <h1>{product.name}</h1>
                    <p className="product-view-category">{product.category} {product.subcategory ? `> ${product.subcategory}` : ''}</p>
                    <p className="product-view-price">Rs. {product.price}</p>

                    <div className="product-view-description">
                        {product.description || "No description available for this exquisite product."}
                    </div>

                    <div className="product-view-meta">
                        <div className="meta-grid">
                            <div className="meta-item">
                                <span className="meta-label">Availability</span>
                                <span className="meta-value">{product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}</span>
                            </div>
                            {product.occasion && (
                                <div className="meta-item">
                                    <span className="meta-label">Occasion</span>
                                    <span className="meta-value">{product.occasion}</span>
                                </div>
                            )}
                            
                            {product.plating && (
                                <div className="meta-item">
                                    <span className="meta-label">Plating</span>
                                    <span className="meta-value">{product.plating}</span>
                                </div>
                            )}
                            
                        </div>
                    </div>                    {product.sizes && product.sizes.length > 0 && (
                        <div className="product-view-size-selector">
                            <span className="size-label">Select Size:</span>
                            <div className="size-options">
                                {product.sizes
                                    .slice()
                                    .sort((a, b) => {
                                        const numA = parseFloat(a);
                                        const numB = parseFloat(b);
                                        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
                                        return String(a).localeCompare(String(b));
                                    })
                                    .map(size => (
                                    <button 
                                        key={size}
                                        type="button"
                                        className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="product-view-actions">
                        <button
                            className="btn-add-cart-large"
                            onClick={handleAddToCart}
                            disabled={product.stock <= 0}
                        >
                            <FiShoppingCart /> {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                        <button
                            className="btn-buy-now-large"
                            onClick={() => {
                                if (handleAddToCart()) {
                                    if (user && product.stock > 0) navigate("/cart");
                                }
                            }}
                            disabled={product.stock <= 0}
                        >
                            <FiBox /> Buy Now
                        </button>
                        <button
                            className={`btn-wishlist-large ${isProductInWishlist ? 'active' : ''}`}
                            onClick={toggleWishlist}
                            title="Toggle Wishlist"
                        >
                            {isProductInWishlist ? <FiHeart style={{ fill: "#ef4444", color: "#ef4444" }} /> : <FiHeart />}
                        </button>
                    </div>
                </div>
            </div>

            <div className="product-reviews-section">
                <div className="reviews-summary-header">
                    <h3>Customer Reviews</h3>
                    {reviews.length > 0 && (
                        <div className="stars-breakdown">
                            {[5,4,3,2,1].map(num => {
                                const count = reviews.filter(r => r.rating === num).length;
                                const percent = (count / reviews.length) * 100;
                                return (
                                    <div key={num} className="star-row">
                                        <span className="star-label">{num} <FiStar /></span>
                                        <div className="star-bar-bg">
                                            <div className="star-bar-fill" style={{ width: `${percent}%` }}></div>
                                        </div>
                                        <span className="star-count">{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="feedback-form-section">
                    <h4>Share Your Review</h4>
                    <form onSubmit={handleFeedbackSubmit}>
                        <div className="form-group">
                            <label>Your Name:</label>
                            <input
                                type="text"
                                name="name"
                                placeholder={user?.email || "Your name"}
                                value={feedbackForm.name}
                                onChange={handleFeedbackChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Rating (Click to rate):</label>
                            <div className="star-rating-input">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <FiStar
                                        key={star}
                                        className={`star ${star <= feedbackForm.rating ? 'active' : ''}`}
                                        onClick={() => handleRatingClick(star)}
                                        style={{ 
                                          fill: star <= feedbackForm.rating ? "#fbbf24" : "transparent",
                                          color: star <= feedbackForm.rating ? "#fbbf24" : "#cbd5e1"
                                        }}
                                    />
                                ))}
                            </div>
                            <p className="rating-display">
                                {feedbackForm.rating > 0 && `You rated: ${feedbackForm.rating} star${feedbackForm.rating > 1 ? 's' : ''}`}
                            </p>
                        </div>

                        <div className="form-group">
                            <label>Your Comment:</label>
                            <textarea
                                name="comment"
                                placeholder="Share your experience with this product..."
                                value={feedbackForm.comment}
                                onChange={handleFeedbackChange}
                                rows="4"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={submittingFeedback}
                            className="btn-submit-feedback"
                        >
                            {submittingFeedback ? "Submitting..." : "Submit Review"}
                        </button>
                    </form>

                </div>

                {reviews.length === 0 ? (
                    <p className="no-reviews">No reviews yet for this product. Be the first to review after purchasing!</p>
                ) : (
                    <div className="review-list">
                        {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review) => (
                            <div key={review.id} className="product-review-card">
                                <div className="pr-header">
                                    <div className="pr-name-status">
                                        <span className="pr-name">{review.name}</span>
                                        {review.status && review.status !== "approved" && (
                                            <span className={`status-badge ${review.status}`}>
                                                {review.status.toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <span className="pr-stars">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <FiStar 
                                            key={star} 
                                            className={star <= review.rating ? "active" : ""}
                                            style={{ 
                                              fill: star <= review.rating ? "#fbbf24" : "transparent",
                                              color: star <= review.rating ? "#fbbf24" : "#cbd5e1"
                                            }}
                                          />
                                        ))}
                                    </span>
                                </div>
                                <p className="pr-comment">"{review.comment}"</p>
                                {review.productImage && (
                                    <div className="pr-product-info">
                                        <img src={review.productImage} alt={review.productName} />
                                        <span>{review.productName}</span>
                                    </div>
                                )}
                                {review.adminReply && (
                                    <div className="admin-reply-box">
                                        <strong>Admin Reply: </strong> {review.adminReply}
                                    </div>
                                )}
                            </div>
                        ))}
                        {reviews.length > 3 && !showAllReviews && (
                            <button className="btn-see-all" onClick={() => setShowAllReviews(true)}>
                                See All {reviews.length} Reviews
                            </button>
                        )}
                        {showAllReviews && (
                             <button className="btn-see-all" onClick={() => { setShowAllReviews(false); window.scrollTo({ top: document.querySelector('.product-reviews-section').offsetTop }); }}>Show Less</button>
                        )}
                    </div>
                )}
            </div>

            {/* Similar Products Section */}
            {relatedProducts.length > 0 && (
                <div className="related-products-section">
                    <h3>Similar Products</h3>
                    <div className="related-products-grid">
                        {relatedProducts.map((relatedProduct) => (
                            <div key={relatedProduct.id} className="related-product-card" onClick={() => navigate(`/product/${relatedProduct.id}`)}>
                                <div className="related-product-image">
                                    <img src={relatedProduct.image || "/placeholder.png"} alt={relatedProduct.name} crossOrigin="anonymous" referrerPolicy="no-referrer" />
                                </div>
                                <div className="related-product-info">
                                    <h4>{relatedProduct.name}</h4>
                                    <p className="related-product-category">{relatedProduct.category}</p>
                                    <p className="related-product-price">Rs. {relatedProduct.price}</p>
                                    <button className="btn-view-related">View Details</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}


        </div>
    );
}

export default ProductView;



