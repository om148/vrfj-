import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiStar, FiMessageSquare, FiSend } from "react-icons/fi";
import "../../styles/pages/HappyCustomers.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const HappyCustomers = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitStatus, setSubmitStatus] = useState({
    loading: false,
    error: null,
    success: false
  });

  // Fetch feedbacks
  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/feedback`);
      setFeedbacks(response.data || []);
    } catch (err) {
      setError("Failed to load reviews. Please try again later.");
      console.error("Error fetching feedbacks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // Submit review
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus({ loading: true, error: null, success: false });

    if (!comment.trim()) {
      setSubmitStatus({
        loading: false,
        error: "Review comment is required.",
        success: false
      });
      return;
    }

    try {
      await axios.post(`${API_URL}/api/feedback`, {
        name: name.trim() || "Anonymous",
        rating,
        comment
      });

      setSubmitStatus({
        loading: false,
        error: null,
        success: true
      });

      // Reset form
      setName("");
      setRating(5);
      setComment("");

      // Reload reviews instantly
      fetchFeedbacks();
    } catch (err) {
      setSubmitStatus({
        loading: false,
        error:
          err.response?.data?.error ||
          "Failed to submit review. Please try again.",
        success: false
      });
      console.error("Error submitting feedback:", err);
    }
  };

  // Render stars
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FiStar 
          key={i} 
          className={`star ${i <= rating ? "filled" : "empty"}`} 
          fill={i <= rating ? "currentColor" : "none"}
        />
      );
    }
    return stars;
  };

  return (
    <div className="happy-customers-container">
      <div className="customers-header">
        <h1>Happy Customers</h1>
        <p>See what our customers have to say about our jewelry!</p>
      </div>

      <div className="feedback-content">
        {/* Reviews Section */}
        <div className="reviews-section">
          <h2>Customer Reviews</h2>

          {loading ? (
            <div className="loading-spinner">Loading reviews...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : feedbacks.length === 0 ? (
            <div className="no-reviews">
              <p>No reviews yet. Be the first to leave one!</p>
            </div>
          ) : (
            <div className="reviews-grid">
              {feedbacks.map((feedback) => (
                <div key={feedback.id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-name">{feedback.name}</div>
                    <div className="review-rating">
                      {renderStars(feedback.rating)}
                    </div>
                  </div>

                  <div className="review-date">
                    {new Date(
                      feedback.createdAt?._seconds
                        ? feedback.createdAt._seconds * 1000
                        : feedback.createdAt
                    ).toLocaleDateString()}
                  </div>

                  {feedback.productName && (
                    <div className="reviewed-product-info">
                      <img
                        src={feedback.productImage || "/placeholder.png"}
                        alt={feedback.productName}
                        className="reviewed-product-thumbnail"
                      />
                      <span className="reviewed-product-name">
                        Reviewed: {feedback.productName}
                      </span>
                    </div>
                  )}

                  <p className="review-comment">"{feedback.comment}"</p>

                  {feedback.adminReply && (
                    <div className="admin-reply-box">
                      <div className="admin-reply-header">
                        Response from VRFJ Owner
                      </div>
                      <p>"{feedback.adminReply}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Form */}
        <div className="submit-section">
          <div className="feedback-form-card">
            <h2>Write a Review</h2>
            <p>We'd love to hear about your experience!</p>

            {submitStatus.success && (
              <div className="success-message">
                Thank you for your feedback! Your review has been submitted
                successfully.
              </div>
            )}

            {submitStatus.error && (
              <div className="error-message">{submitStatus.error}</div>
            )}

            <form onSubmit={handleSubmit} className="feedback-form">
              <div className="form-group">
                <label>Your Name (Optional)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                />
              </div>

              <div className="form-group">
                <label>Rating</label>
                <div
                  className="rating-selector"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FiStar
                      key={star}
                      className={`star-select ${star <= (hoverRating || rating) ? "active" : ""}`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      fill={star <= (hoverRating || rating) ? "currentColor" : "none"}
                    />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Your Review *</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you think..."
                  rows="4"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="submit-btn"
                disabled={submitStatus.loading}
              >
                {submitStatus.loading ? "Submitting..." : "Submit Review"} <FiSend />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HappyCustomers;
