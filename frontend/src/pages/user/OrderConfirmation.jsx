/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { FiCheckCircle, FiPackage, FiArrowRight, FiEye, FiFileText } from "react-icons/fi";
import "../styles/OrderConfirmation.css";

function OrderConfirmation() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewingInvoice, setViewingInvoice] = useState(false); // for invoice modal

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchOrder();
  }, [orderId, user]);

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const fetchOrder = async () => {
    try {
      // ✅ FIXED API ROUTE
      const response = await axios.get(
        `${API}/api/orders/details/${orderId}`
      );

      setOrder(response.data);
    } catch (error) {
      console.error("Error fetching order:", error);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  // 🔄 LOADING
  if (loading) {
    return (
      <div className="confirmation-container">
        <p>Loading order details...</p>
      </div>
    );
  }

  // ❌ NOT FOUND
  if (!order) {
    return (
      <div className="confirmation-container">
        <p>Order not found.</p>
        <button onClick={() => navigate("/")} className="btn-continue">
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div className="confirmation-container">
      <div className="confirmation-card">
        <div className="success-icon">
          <FiCheckCircle />
        </div>

        <h1>Order Confirmed!</h1>
        <p className="confirmation-message">
          Thank you for your order. Your order has been successfully created.
        </p>

        {/* ✅ ORDER INFO */}
        <div className="order-info">
          <div className="info-row">
            <span>Order ID:</span>
            <span className="order-id">{order.id || order._id}</span>
          </div>

          <div className="info-row">
            <span>Order Date:</span>
            <span>
              {order.createdAt
                ? new Date(order.createdAt).toLocaleDateString()
                : "N/A"}
            </span>
          </div>

          <div className="info-row">
            <span>Total Amount:</span>
            <span className="amount">
              ₹ {Number(order.totalAmount || 0).toFixed(2)}
            </span>
          </div>

          <div className="info-row">
            <span>Status:</span>
            <span className="status pending">
              {order.status
                ? order.status.charAt(0).toUpperCase() +
                  order.status.slice(1)
                : "Pending"}
            </span>
          </div>
        </div>

        {/* SHIPPING */}
        <div className="shipping-info">
          <h2>Shipping To</h2>
          <p>{order.customerName}</p>
          <p>{order.shippingAddress?.address}</p>
          <p>
            {order.shippingAddress?.city},{" "}
            {order.shippingAddress?.state}{" "}
            {order.shippingAddress?.zipCode}
          </p>
          <p>Phone: {order.customerPhone}</p>
        </div>

        {/*  ITEMS */}
        <div className="items-summary">
          <h2>Order Summary</h2>

          <table className="summary-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {order.items && order.items.length > 0 ? (
                order.items.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <div style={{ display: "flex", gap: "10px" }}>
                        {/* IMAGE FIX */}
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{
                              width: "50px",
                              height: "50px",
                              objectFit: "cover",
                              borderRadius: "6px",
                            }}
                          />
                        )}

                        <span>{item.name}</span>
                      </div>
                    </td>

                    <td>{item.quantity}</td>

                    <td>
                      ₹ {Number(item.price || 0).toFixed(2)}
                    </td>

                    <td>
                      ₹ {(Number(item.price || 0) * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No items found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 🎯 ACTIONS */}
        <div className="confirmation-actions">
          <button
            onClick={() => navigate("/orders")}
            className="btn-view-orders"
          >
            <FiPackage /> View My Orders
          </button>

          <button
            onClick={() => setViewingInvoice(true)}
            className="btn-view-invoice-inline"
          >
            <FiEye /> View Invoice
          </button>

          <button
            onClick={() => navigate("/")}
            className="btn-continue"
          >
            Continue Shopping <FiArrowRight />
          </button>
        </div>

        {viewingInvoice && (
          <div className="modal-overlay" onClick={() => setViewingInvoice(false)}>
            <div className="invoice-preview-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3><FiFileText /> Invoice Details</h3>
                <button className="modal-close-btn" onClick={() => setViewingInvoice(false)}>✕</button>
              </div>
              <div className="invoice-content-box">
                <div className="invoice-brand">
                  <h2>VR Fashion Jewellery</h2>
                  <p>Premium Jewellery Collection</p>
                </div>
                <div className="invoice-info-grid">
                  <div className="info-col">
                    <strong>Customer:</strong>
                    <p>{order.customerName}</p>
                    <p>{order.customerPhone}</p>
                  </div>
                  <div className="info-col">
                    <strong>Order ID:</strong>
                    <p>{order._id || order.id}</p>
                    <strong>Date:</strong>
                    <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <table className="invoice-items-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Item</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items?.map((item, idx) => (
                      <tr key={idx}>
                        <td className="inv-img-cell">
                          <img 
                            src={item.image || "/placeholder.png"} 
                            alt={item.name} 
                            className="inv-thumb"
                            crossOrigin="anonymous"
                            referrerPolicy="no-referrer"
                          />
                        </td>
                        <td>{item.name}</td>
                        <td>₹{item.price}</td>
                        <td>{item.quantity}</td>
                        <td>₹{item.price * item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="invoice-footer">
                  <div className="final-total">
                    <span>Grand Total:</span>
                    <strong>₹{order.totalAmount}</strong>
                  </div>
                  <p className="thank-you-msg">Thank you for shopping with us!</p>
                </div>
              </div>
              <div className="modal-buttons">
                <button onClick={() => setViewingInvoice(false)} className="btn-cancel-modal">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <p className="confirmation-note">
          A confirmation email has been sent to {order.customerEmail}
        </p>
      </div>
    </div>
  );
}

export default OrderConfirmation;
