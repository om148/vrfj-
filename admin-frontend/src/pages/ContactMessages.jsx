/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import {
  FiMail, FiTrash2, FiCheck, FiUser,
  FiMessageSquare, FiPhone, FiAlertTriangle, FiX
} from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/common.css";
import "../styles/pages/ContactMessages.css";

const ContactMessages = () => {
  const [messages, setMessages]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [replyingTo, setReplyingTo]     = useState(null);
  const [replyText, setReplyText]       = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null); // for inline confirm

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const fetchMessages = async () => {
    try {
      const res  = await fetch(`${API_URL}/api/contact`);
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch messages");
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await fetch(`${API_URL}/api/contact/${id}/read`, { method: "PATCH" });
      toast.success("Marked as read");
      fetchMessages();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/contact/${replyingTo.id}/reply`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: replyText })
      });
      if (res.ok) {
        toast.success("Reply sent successfully!");
        setReplyingTo(null);
        setReplyText("");
        fetchMessages();
      }
    } catch (error) {
      toast.error("Failed to send reply");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`${API_URL}/api/contact/${deleteTarget}`, { method: "DELETE" });
      toast.success("Message deleted");
      setDeleteTarget(null);
      fetchMessages();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const formatDate = (dateVal) => {
    if (!dateVal) return "-";
    let d;
    if (dateVal.seconds)  d = new Date(dateVal.seconds  * 1000);
    else if (dateVal._seconds) d = new Date(dateVal._seconds * 1000);
    else d = new Date(dateVal);
    return isNaN(d) ? "-" : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="header-title">
          <FiMail className="header-icon" />
          <h1>Contact Messages</h1>
        </div>
        <span className="msg-count-badge">{messages.length} Messages</span>
      </div>

      {loading ? (
        <div className="loading">Loading messages…</div>
      ) : messages.length === 0 ? (
        <div className="empty-contacts">
          <FiMail size={50} />
          <p>No contact messages yet.</p>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.map(msg => (
                <tr key={msg.id} className={msg.status === "unread" ? "unread-row" : ""}>
                  <td className="date-cell">{formatDate(msg.createdAt)}</td>
                  <td><span className="name-cell"><FiUser /> {msg.name}</span></td>
                  <td><span className="phone-cell"><FiPhone /> {msg.phone || "—"}</span></td>
                  <td className="email-cell">{msg.email}</td>
                  <td className="subject-cell">{msg.subject || "No Subject"}</td>
                  <td className="msg-cell">
                    <div className="msg-text">{msg.message}</div>
                    {msg.reply && (
                      <div className="admin-reply-preview">
                        <span className="reply-label">Admin Reply</span>
                        {msg.reply}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${msg.status}`}>{msg.status}</span>
                  </td>
                  <td className="actions-cell">
                    <div className="action-buttons">
                      {/* Reply */}
                      <button
                        onClick={() => { setReplyingTo(msg); setReplyText(msg.reply || ""); }}
                        className="action-icon-btn reply"
                        title="Reply"
                      >
                        <FiMessageSquare />
                      </button>

                      {/* Mark Read */}
                      {msg.status === "unread" && (
                        <button
                          onClick={() => handleMarkAsRead(msg.id)}
                          className="action-icon-btn read"
                          title="Mark as Read"
                        >
                          <FiCheck />
                        </button>
                      )}

                      {/* Delete — triggers inline modal */}
                      <button
                        onClick={() => setDeleteTarget(msg.id)}
                        className="action-icon-btn danger"
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── REPLY MODAL ──────────────────────── */}
      {replyingTo && (
        <div className="cm-modal-overlay" onClick={() => setReplyingTo(null)}>
          <div className="cm-modal" onClick={e => e.stopPropagation()}>
            <div className="cm-modal-header">
              <h2>Reply to {replyingTo.name}</h2>
              <button className="cm-close-btn" onClick={() => setReplyingTo(null)}><FiX /></button>
            </div>
            <div className="form-group">
              <label>Their Message</label>
              <div className="quoted-msg">"{replyingTo.message}"</div>
            </div>
            <div className="form-group">
              <label>Your Reply</label>
              <textarea
                rows="5"
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="Type your reply here…"
              />
            </div>
            <div className="cm-modal-actions">
              <button onClick={handleSendReply} className="cm-btn-send">Send Reply</button>
              <button onClick={() => setReplyingTo(null)} className="cm-btn-cancel">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRM MODAL ─────────────── */}
      {deleteTarget && (
        <div className="cm-modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="cm-modal cm-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="cm-delete-icon"><FiAlertTriangle /></div>
            <h3>Delete Message?</h3>
            <p>This action is permanent and cannot be undone.</p>
            <div className="cm-modal-actions">
              <button onClick={handleDelete} className="cm-btn-danger">Yes, Delete</button>
              <button onClick={() => setDeleteTarget(null)} className="cm-btn-cancel">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactMessages;
