import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";
import { 
  FiPackage, FiMapPin, FiPhone, FiCheckCircle, 
  FiClock, FiFileText, FiDownload, FiEdit3, 
  FiXCircle, FiRotateCcw, FiStar, FiChevronRight,
  FiTruck, FiCreditCard, FiHome, FiEye
} from "react-icons/fi";
import "../styles/Orders.css";

function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState(null);
  const [reviewingOrder, setReviewingOrder] = useState(null);
  const [reviewingProduct, setReviewingProduct] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: "" });
  const [newAddress, setNewAddress] = useState({
    address: "",
    city: "",
    state: "",
    zipCode: "",
    phone: ""
  });
  const [cancelConfirmId, setCancelConfirmId] = useState(null); // for cancel confirm modal
  const [viewingInvoice, setViewingInvoice] = useState(null); // for invoice modal

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      if (!user) {
        setOrders([]);
        return;
      }
      const { data } = await axios.get(`${API}/api/orders/user/${user.id}`);
      setOrders(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API, user]);

  useEffect(() => {
    if (!user) return;
    fetchOrders();
  }, [user, fetchOrders]);


  const handleCancel = async (orderId) => {
    try {
      await axios.patch(`${API}/api/orders/${orderId}/status`, {
        status: "cancelled"
      });
      setCancelConfirmId(null);
      fetchOrders();
      toast.success("Order cancelled successfully");
    } catch (err) {
      console.error("Failed to cancel order", err);
      toast.error("Failed to cancel order");
    }
  };

  const handleReturn = async (orderId) => {
    if (!window.confirm("Return this order?")) return;
    try {
      await axios.patch(`${API}/api/orders/${orderId}/status`, {
        status: "returned"
      });
      fetchOrders();
      toast.success("Order returned successfully");
    } catch (err) {
      console.error("Failed to return order", err);
      toast.error("Failed to return order");
    }
  };

  const handleEditAddress = (order) => {
    setEditingAddress(order._id || order.id);
    setNewAddress({
      address: order.shippingAddress?.address || "",
      city: order.shippingAddress?.city || "",
      state: order.shippingAddress?.state || "",
      zipCode: order.shippingAddress?.zipCode || order.shippingAddress?.zip || "",
      phone: order.customerPhone || ""
    });
  };

  const handleSaveAddress = async (orderId) => {
    try {
      await axios.patch(`${API}/api/orders/${orderId}/address`, {
        shippingAddress: {
          address: newAddress.address,
          city: newAddress.city,
          state: newAddress.state,
          zipCode: newAddress.zipCode
        },
        customerPhone: newAddress.phone
      });
      setEditingAddress(null);
      fetchOrders();
      toast.success("Address updated successfully");
    } catch (err) {
      console.error("Failed to update address", err);
      toast.error("Failed to update address");
    }
  };

  const handleReviewSubmit = async (orderId, customerName) => {
    if (!reviewData.comment.trim()) {
      toast.warning("Please enter a comment");
      return;
    }

    try {
      await axios.post(`${API}/api/feedback`, {
        name: customerName || user.displayName || "Anonymous",
        rating: reviewData.rating,
        comment: reviewData.comment,
        orderId: orderId,
        productId: reviewingProduct?.id || null,
        productName: reviewingProduct?.name || null,
        productImage: reviewingProduct?.image || null
      });
      toast.success("Thank you for your review! It will be visible once approved.");
      setReviewingOrder(null);
      setReviewingProduct(null);
      setReviewData({ rating: 5, comment: "" });
    } catch (err) {
      console.error("Failed to submit review", err);
      toast.error("Failed to submit review");
    }
  };

  if (loading) return <h3 className="loading">Loading Orders...</h3>;

  // Calculate estimated delivery date (5-7 business days from order date)
  const getEstimatedDeliveryDate = (orderDate) => {
    const date = new Date(orderDate);
    const daysToAdd = 5; // Base delivery time
    date.setDate(date.getDate() + daysToAdd);
    return date;
  };

  // Helper to safely parse dates (ISO String or Firestore Timestamp)
  const safeDate = (dateVal) => {
    if (!dateVal) return new Date();
    if (typeof dateVal === 'string') return new Date(dateVal);
    if (dateVal.seconds) return new Date(dateVal.seconds * 1000);
    return new Date(dateVal);
  };



  // Calculate actual delivered date or expected date
  const getDeliveryDateDisplay = (order) => {
    if (order.status === "delivered") {
      const dDate = order.deliveredAt || order.updatedAt;
      return {
        date: safeDate(dDate).toLocaleDateString('en-IN'),
        label: "Delivered on"
      };
    } else if (order.status === "cancelled") {
      return {
        date: "-",
        label: "Cancelled"
      };
    } else if (order.status === "returned") {
      const rDate = order.updatedAt;
      return {
        date: safeDate(rDate).toLocaleDateString('en-IN'),
        label: "Returned on"
      };
    } else {
      const estimatedDate = getEstimatedDeliveryDate(order.createdAt);
      return {
        date: safeDate(estimatedDate).toLocaleDateString('en-IN'),
        label: "Expected Delivery"
      };
    }
  };

  const statusSteps = ["pending", "processing", "shipped", "delivered"];
  const getStepIndex = (status) => statusSteps.indexOf(status);

  // Calculate return eligibility
  const getReturnStatus = (order) => {
    if (order.status !== "delivered") return { canReturn: false, reason: "Not yet delivered", daysRemaining: 0 };
    
    const deliveredAt = order.deliveredAt ? new Date(order.deliveredAt) : new Date(order.updatedAt);
    const daysSinceDelivery = Math.floor((Date.now() - deliveredAt.getTime()) / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, 7 - daysSinceDelivery);
    
    if (daysRemaining > 0) {
      return { canReturn: true, reason: `${daysRemaining} day${daysRemaining > 1 ? 's' : ''} left to return`, daysRemaining };
    } else {
      return { canReturn: false, reason: "Return period expired", daysRemaining: 0 };
    }
  };

  const generateInvoice = (order) => {
    try {
      const doc = new jsPDF();
      const orderId = order?._id || order?.id || "N/A";
      const date = order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : new Date().toLocaleDateString();

      // Header
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text("INVOICE", 14, 22);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Order ID: ${orderId}`, 14, 30);
      doc.text(`Date: ${date}`, 14, 35);
      doc.text(`Status: ${(order?.status || 'Pending').toUpperCase()}`, 14, 40);

      // Customer Info
      doc.setFontSize(12);
      doc.setTextColor(40, 40, 40);
      doc.text("Billed To:", 14, 55);
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Name: ${order?.customerName || user?.displayName || 'Customer'}`, 14, 62);
      doc.text(`Phone: ${order?.customerPhone || 'N/A'}`, 14, 67);
      doc.text(`Address: ${order?.shippingAddress?.address || ''}, ${order?.shippingAddress?.city || ''}`, 14, 72);
      doc.text(`${order?.shippingAddress?.state || ''} - ${order?.shippingAddress?.zipCode || order?.shippingAddress?.zip || ''}`, 14, 77);

      // Table Data
      const tableColumn = ["Item", "Price", "Quantity", "Total"];
      const tableRows = [];

      (order?.items || []).forEach(item => {
        const price = Number(item.price || 0);
        const qty = Number(item.quantity || 1);
        const itemTotal = (price * qty).toFixed(2);
        const rowData = [
          item.name || "Unnamed Item",
          `Rs. ${price}`,
          qty,
          `Rs. ${itemTotal}`
        ];
        tableRows.push(rowData);
      });

      autoTable(doc, {
        startY: 85,
        head: [tableColumn],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] }, // Green matching theme
        styles: { fontSize: 10, cellPadding: 4, valign: 'middle' },
        columnStyles: {
          0: { cellWidth: 80 },
          1: { cellWidth: 30, halign: 'right' },
          2: { cellWidth: 30, halign: 'center' },
          3: { cellWidth: 40, halign: 'right' }
        }
      });

      // Total
      const finalY = doc.lastAutoTable.finalY || 85;
      doc.setFontSize(12);
      doc.setTextColor(40, 40, 40);
      const totalAmount = Number(order?.totalAmount || 0).toFixed(2);
      doc.text(`Total Amount: Rs. ${totalAmount}`, 140, finalY + 10);

      // Footer
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text("Thank you for shopping with us!", 105, 280, null, null, "center");

      // Download
      doc.save(`Invoice_${orderId}.pdf`);
      toast.success("Invoice downloaded!");
    } catch (err) {
      console.error("Invoice Generation Error:", err);
      toast.error("Error generating invoice. Please try again.");
    }
  };

  return (
    <div className="orders-wrapper">
      <h2><FiPackage /> My Orders</h2>
      
      {orders.length === 0 && <p className="no-orders-msg">No orders yet.</p>}

      <div className="orders-grid">
        {orders.map((order) => {
          const deliveryInfo = getDeliveryDateDisplay(order);
          const orderId = order._id || order.id;
          return (
            <div key={orderId} className="order-card-modern">
              <div className="order-card-header">
                <div className="order-header-main">
                  <span className="order-number">Order #{orderId.slice(-8).toUpperCase()}</span>
                  <span className={`status-badge-modern ${order.status}`}>
                    {order.status.toUpperCase()}
                  </span>
                </div>
                <div className="order-header-meta">
                  <span className="order-date"><FiClock /> {new Date(order.createdAt).toLocaleDateString()}</span>
                  <span className="order-total">₹{order.totalAmount}</span>
                </div>
              </div>

              <div className="order-card-body">
                <div className="order-items-preview">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="preview-item">
                      <img
                        src={item.image || "/placeholder.png"}
                        alt={item.name}
                        crossOrigin="anonymous" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="preview-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-qty">Qty: {item.quantity} × ₹{item.price}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-delivery-info">
                  <div className="info-section">
                    <h4><FiMapPin /> Shipping To</h4>
                    <p>{order.shippingAddress?.address}, {order.shippingAddress?.city}</p>
                    <p>{order.shippingAddress?.state} - {order.shippingAddress?.zipCode || order.shippingAddress?.zip}</p>
                    <p><FiPhone /> {order.customerPhone}</p>
                  </div>
                  <div className="info-section">
                    <h4><FiTruck /> {deliveryInfo.label}</h4>
                    <p className="delivery-date-highlight">{deliveryInfo.date}</p>
                    <div className="order-stepper-mini">
                      {statusSteps.map((step, idx) => {
                        const isDone = getStepIndex(order.status) >= idx;
                        return (
                          <div key={step} className={`step-dot ${isDone ? 'done' : ''}`} title={step} />
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-card-actions">
                <div className="primary-actions">
                  <button onClick={() => setViewingInvoice(order)} className="btn-view-invoice">
                    <FiEye /> View Invoice
                  </button>
                </div>
                
                <div className="secondary-actions">
                  {order.status === "pending" || order.status === "processing" ? (
                    <>
                      <button onClick={() => handleEditAddress(order)} className="btn-edit-action">
                        <FiEdit3 /> Edit
                      </button>
                      <button onClick={() => setCancelConfirmId(orderId)} className="btn-cancel-action">
                        <FiXCircle /> Cancel
                      </button>
                    </>
                  ) : order.status === "delivered" ? (
                    <>
                      {getReturnStatus(order).canReturn && (
                        <button onClick={() => handleReturn(orderId)} className="btn-return-action">
                          <FiRotateCcw /> Return
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          setReviewingOrder(orderId);
                          if (order.items?.length > 0) setReviewingProduct(order.items[0]);
                        }} 
                        className="btn-review-action"
                      >
                        <FiStar /> Review
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelConfirmId && (
        <div className="modal-overlay" onClick={() => setCancelConfirmId(null)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-modal-icon">⚠️</div>
            <h4>Cancel Order?</h4>
            <p>Are you sure you want to cancel this order? This action cannot be undone.</p>
            <div className="modal-buttons">
              <button
                onClick={() => handleCancel(cancelConfirmId)}
                className="btn-confirm-cancel"
              >
                <FiXCircle /> Yes, Cancel Order
              </button>
              <button
                onClick={() => setCancelConfirmId(null)}
                className="btn-cancel-modal"
              >
                Keep Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Address Modal */}
      {editingAddress && (
        <div className="modal-overlay" onClick={() => setEditingAddress(null)}>
          <div className="address-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4><FiMapPin /> Edit Shipping Address</h4>
              <button className="modal-close-btn" onClick={() => setEditingAddress(null)}>✕</button>
            </div>
            <div className="modal-input-group">
              <FiHome className="modal-input-icon" />
              <input
                placeholder="Street Address"
                value={newAddress.address}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, address: e.target.value })
                }
              />
            </div>
            <div className="address-row">
              <input
                placeholder="City"
                value={newAddress.city}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, city: e.target.value })
                }
              />
              <input
                placeholder="State"
                value={newAddress.state}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, state: e.target.value })
                }
              />
            </div>
            <div className="address-row">
              <input
                placeholder="PIN Code"
                value={newAddress.zipCode}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, zipCode: e.target.value })
                }
              />
              <input
                placeholder="Phone Number"
                value={newAddress.phone}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, phone: e.target.value })
                }
              />
            </div>
            <div className="modal-buttons">
              <button
                onClick={() => handleSaveAddress(editingAddress)}
                className="btn-save"
              >
                Save Address
              </button>
              <button
                onClick={() => setEditingAddress(null)}
                className="btn-cancel-modal"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewingOrder && (
        <div className="modal-overlay" onClick={() => { setReviewingOrder(null); setReviewingProduct(null); }}>
        <div className="address-modal" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
          <h4>Leave a Review</h4>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Select Item to Review:</label>
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
              {(orders.find(o => (o._id || o.id) === reviewingOrder)?.items || []).map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setReviewingProduct(item)}
                  style={{
                    border: reviewingProduct?.id === item.id ? '2px solid #c98a40' : '1px solid #ddd',
                    borderRadius: '8px', padding: '5px', cursor: 'pointer', textAlign: 'center', minWidth: '80px'
                  }}
                >
                  <img src={item.image || "/placeholder.png"} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover' }} crossOrigin="anonymous" referrerPolicy="no-referrer" />
                  <p style={{ fontSize: '11px', margin: '5px 0 0 0', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '70px' }}>{item.name}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rating</label>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <FiStar
                  key={star}
                  onClick={() => setReviewData({ ...reviewData, rating: star })}
                  className={`star-icon ${star <= reviewData.rating ? "active" : ""}`}
                />
              ))}
            </div>
          </div>

          <textarea
            placeholder="Write your review here..."
            value={reviewData.comment}
            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
            rows="4"
            style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc' }}
          />

          <div className="modal-buttons">
            <button
              onClick={() => handleReviewSubmit(reviewingOrder, orders.find(o => (o._id || o.id) === reviewingOrder)?.customerName)}
              className="btn-save"
            >
              Submit Review
            </button>
            <button
              onClick={() => {
                setReviewingOrder(null);
                setReviewingProduct(null);
              }}
              className="btn-cancel-modal"
            >
              Cancel
            </button>
          </div>
        </div>
        </div>
      )}

      {/* View Bill Modal */}
      {viewingInvoice && (
        <div className="modal-overlay" onClick={() => setViewingInvoice(null)}>
          <div className="invoice-preview-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><FiFileText /> Invoice Details</h3>
              <button className="modal-close-btn" onClick={() => setViewingInvoice(null)}>✕</button>
            </div>
            <div className="invoice-content-box">
              <div className="invoice-brand">
                <h2>VR Fashion Jewellery</h2>
                <p>Premium Jewellery Collection</p>
              </div>
              <div className="invoice-info-grid">
                <div className="info-col">
                  <strong>Customer:</strong>
                  <p>{viewingInvoice.customerName}</p>
                  <p>{viewingInvoice.customerPhone}</p>
                </div>
                <div className="info-col">
                  <strong>Order ID:</strong>
                  <p>{viewingInvoice._id || viewingInvoice.id}</p>
                  <strong>Date:</strong>
                  <p>{new Date(viewingInvoice.createdAt).toLocaleDateString()}</p>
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
                  {viewingInvoice.items?.map((item, idx) => (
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
                  <strong>₹{viewingInvoice.totalAmount}</strong>
                </div>
                <p className="thank-you-msg">Thank you for shopping with us!</p>
              </div>
            </div>
            <div className="modal-buttons">
              <button onClick={() => setViewingInvoice(null)} className="btn-cancel-modal">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
