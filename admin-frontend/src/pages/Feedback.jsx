import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { 
  FiMessageSquare, 
  FiRefreshCw, 
  FiTrash2, 
  FiMessageCircle, 
  FiSend, 
  FiX, 
  FiStar,
  FiCalendar,
  FiUser,
  FiBox
} from "react-icons/fi";
import "../styles/pages/Feedback.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const Feedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const [feedbackRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/api/feedback/all`),
        axios.get(`${API_URL}/api/users`)
      ]);
      const users = usersRes.data || [];

      // Sort by newest first and map proper names
      const sortedData = Array.isArray(feedbackRes.data) ? feedbackRes.data
        .map(f => {
          // If the feedback name is an email, find the user's real name
          const matchedUser = users.find(u => u.email === f.name || u.name === f.name);
          return {
            ...f,
            displayName: matchedUser && matchedUser.name ? matchedUser.name : f.name
          };
        })
        .sort((a, b) => {
          const dateA = new Date(a.createdAt._seconds ? a.createdAt._seconds * 1000 : a.createdAt);
          const dateB = new Date(b.createdAt._seconds ? b.createdAt._seconds * 1000 : b.createdAt);
          return dateB - dateA;
        }) : [];
      setFeedbacks(sortedData);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch feedbacks or users");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this feedback?")) return;
    try {
      await axios.delete(`${API_URL}/api/feedback/${id}`);
      setFeedbacks(prev => prev.filter(f => f.id !== id));
      toast.success("Feedback deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete feedback");
    }
  };

  const handleReply = async (id) => {
    if (!replyText.trim()) {
      toast.warning("Please enter a reply");
      return;
    }
    try {
      await axios.patch(`${API_URL}/api/feedback/${id}/reply`, { adminReply: replyText });
      setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, adminReply: replyText } : f));
      setReplyingTo(null);
      setReplyText("");
      toast.success("Reply added successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to add reply");
    }
  };


  const filteredFeedbacks = feedbacks;

  const renderStars = (rating) => {
    return (
      <div className="star-display">
        {[1, 2, 3, 4, 5].map((star) => (
          <FiStar
            key={star}
            className={`star-icon ${star <= rating ? "active" : ""}`}
            style={{ fill: star <= rating ? "#fbbf24" : "transparent" }}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="feedback-admin-container">
        <h1>Feedback & Reviews</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="feedback-admin-container">
      <div className="feedback-header">
        <h1><FiMessageSquare className="title-icon" /> Reviews Management</h1>
        <button onClick={fetchFeedbacks} className="btn-refresh">
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {filteredFeedbacks.length === 0 ? (
        <p className="no-feedback">No feedback found.</p>
      ) : (
        <div className="feedback-table-container">
          <table className="feedback-table">
            <thead>
              <tr>
                <th><FiCalendar /> Date</th>
                <th><FiBox /> Product</th>
                <th><FiUser /> Name</th>
                <th><FiStar /> Rating</th>
                <th><FiMessageSquare /> Comment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFeedbacks.map((item) => (
                <React.Fragment key={item.id}>
                  <tr className={`status-${item.status}`}>
                    <td className="date-col">
                      {new Date(item.createdAt._seconds ? item.createdAt._seconds * 1000 : item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="product-col">
                      <div className="product-info">
                        {item.productImage && (
                          <img src={item.productImage} alt={item.productName} className="product-thumbnail" />
                        )}
                        <span className="product-name">{item.productName || ""}</span>
                      </div>
                    </td>
                    <td className="name-col">{item.displayName || item.name || ""}</td>
                    <td className="rating-col star-rating">{renderStars(item.rating)}</td>
                    <td className="comment-col">
                      <div className="comment-text" title={item.comment}>
                        {item.comment}
                      </div>
                    </td>
                    <td className="actions-col">
                      <div className="action-buttons">
                        <button
                          onClick={() => setReplyingTo(replyingTo === item.id ? null : item.id)}
                          className="btn-reply"
                          title="Reply"
                        >
                          <FiMessageCircle /> Reply
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="btn-delete"
                          title="Delete"
                        >
                          <FiTrash2 /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  {replyingTo === item.id && (
                    <tr className="reply-row">
                      <td colSpan="6">
                        <div className="reply-form">
                          <h4>Add Reply</h4>
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type your reply here..."
                            rows="3"
                          />
                          <div className="reply-buttons">
                            <button
                              onClick={() => handleReply(item.id)}
                              className="btn-send-reply"
                            >
                              <FiSend /> Send Reply
                            </button>
                            <button
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText("");
                              }}
                              className="btn-cancel-reply"
                            >
                              <FiX /> Cancel
                            </button>
                          </div>
                        </div>
                        {item.adminReply && (
                          <div className="admin-reply-display">
                            <strong>Admin Reply:</strong> {item.adminReply}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Feedback;
