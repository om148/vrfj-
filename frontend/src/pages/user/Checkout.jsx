import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { FiTruck, FiCreditCard, FiShoppingBag, FiCheckCircle, FiArrowRight, FiInfo, FiPlus, FiMinus, FiTrash2 } from "react-icons/fi";
import "../styles/Checkout.css";

function Checkout() {
  const { cart: contextCart, totalPrice: contextTotalPrice, clearCart, updateQuantity, removeFromCart } = useCart();
  const location = useLocation();
  const buyNowItem = location.state?.buyNowItem || null;

  // Use Buy Now item if present, otherwise use context cart
  const checkoutItems = buyNowItem ? [buyNowItem] : contextCart;
  const checkoutTotal = buyNowItem ? (buyNowItem.price * buyNowItem.quantity) : contextTotalPrice;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    paymentMethod: "credit-card",
    cardNumber: "",
    cardBrand: "",
    expiryDate: "",
    cvv: "",
    upiId: "",
  });

  const handleInputChange = (e) => {
    let { name, value } = e.target;

    // Auto-format Expiry Date as MM/YY
    if (name === "expiryDate") {
      value = value.replace(/\D/g, ""); // Remove non-digits
      if (value.length > 2) {
        value = value.substring(0, 2) + "/" + value.substring(2, 4);
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.phone ||
      !formData.address ||
      !formData.city ||
      !formData.state ||
      !formData.zipCode
    ) {
      toast.warning("Please fill all shipping fields");
      return false;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      toast.warning("Please enter a valid 10-digit phone number");
      return false;
    }

    if (!/^\d{5,6}$/.test(formData.zipCode)) {
      toast.warning("Please enter a valid zip code");
      return false;
    }

    // Payment Section Validations
    if (formData.paymentMethod === "credit-card" || formData.paymentMethod === "debit-card") {
       if (!formData.cardNumber || !formData.expiryDate || !formData.cvv) {
          toast.warning("Please enter complete card details");
          return false;
       }
       // Expiry date validation (MM/YY)
       if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
         toast.warning("Expiry date must be in MM/YY format");
         return false;
       }
       // Simple card number validation (typically 16 digits, but allowing 12-19)
       const cleanCard = formData.cardNumber.replace(/\s/g, '');
       if (!/^\d{12,19}$/.test(cleanCard)) {
         toast.warning("Please enter a valid card number");
         return false;
       }
       // CVV validation (3 or 4 digits)
       if (!/^\d{3,4}$/.test(formData.cvv)) {
         toast.warning("CVV must be 3 or 4 digits");
         return false;
       }
    }

    if (formData.paymentMethod === "upi") {
      if (!formData.upiId) {
        toast.warning("Please enter your UPI ID");
        return false;
      }
      if (!formData.upiId.includes("@")) {
        toast.warning("Please enter a valid UPI ID (e.g. name@upi)");
        return false;
      }
    }

    return true;
  };

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const handleCreateOrder = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (checkoutItems.length === 0) {
      toast.warning("Your cart is empty");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        userId: user.id || user.uid,
        userEmail: user.email,
        customerName: `${formData.firstName} ${formData.lastName}`,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        items: checkoutItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          category: item.category,
          image: item.image,
          size: item.size
        })),
        totalAmount: checkoutTotal,
        paymentMethod: formData.paymentMethod,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      const response = await axios.post(
        `${API}/api/orders`,
        orderData
      );

      if (response.status === 201) {
        // Record payment for ALL methods
        await axios.post(`${API}/api/payments`, {
          orderId: response.data.orderId,
          userId: user.id || user.uid,
          userName: `${formData.firstName} ${formData.lastName}`,
          amount: checkoutTotal,
          method: formData.paymentMethod,
          status: formData.paymentMethod === "cod" ? "pending" : "completed",
          cartInfo: checkoutItems.map(i => ({ name: i.name, qty: i.quantity }))
        });

        toast.success("Order created successfully!");
        clearCart();
        navigate(`/order-confirmation/${response.data.orderId}`);
      }
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error(
        error.response?.data?.message ||
        "Failed to create order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="checkout-container">
        <h1>Checkout</h1>
        <p>Please login to proceed with checkout.</p>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="checkout-container">
        <h1>Checkout</h1>
        <p>Your cart is empty. Please add items before checkout.</p>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <div className="checkout-content">
        <div className="checkout-form">
          <form onSubmit={handleCreateOrder}>
            <div className="form-section">
              <h2><FiTruck className="section-icon" /> Shipping Information</h2>

              <div className="form-row">
                <div>
                    <label>First Name</label>
                    <input
                    type="text"
                    name="firstName"
                    placeholder="e.g. Jane"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    />
                </div>
                <div>
                    <label>Last Name</label>
                    <input
                    type="text"
                    name="lastName"
                    placeholder="e.g. Doe"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    />
                </div>
              </div>

              <div className="form-row">
                <div>
                    <label>Email Address</label>
                    <input
                    type="email"
                    name="email"
                    placeholder="jane@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    />
                </div>
                <div>
                    <label>Phone Number</label>
                    <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    />
                </div>
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label>Street Address</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Apartment, suite, etc."
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-row">
                <div>
                    <label>City</label>
                    <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    />
                </div>
                <div>
                    <label>State</label>
                    <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    />
                </div>
              </div>

              <div style={{ maxWidth: '200px' }}>
                <label>Pincode</label>
                <input
                  type="text"
                  name="zipCode"
                  placeholder="6-digit PIN"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-section">
              <h2><FiCreditCard className="section-icon" /> Payment Method</h2>

              <div className="payment-methods-list-flipkart">
                {/* Credit/Debit Card Option */}
                <div 
                    className={`payment-option-row ${['credit-card', 'debit-card'].includes(formData.paymentMethod) ? 'active' : ''}`}
                    onClick={() => handleInputChange({ target: { name: 'paymentMethod', value: 'credit-card' }})}
                >
                    <div className="option-header">
                        <input type="radio" checked={['credit-card', 'debit-card'].includes(formData.paymentMethod)} readOnly />
                        <div className="option-info">
                            <span className="option-title">Credit / Debit Card</span>
                            <span className="option-subtitle">All major cards supported</span>
                        </div>
                    </div>
                    {['credit-card', 'debit-card'].includes(formData.paymentMethod) && (
                        <div className="option-content expanded premium-card-form" onClick={(e) => e.stopPropagation()}>
                            <div className="card-input-wrapper">
                                <div className="card-number-row">
                                    <input 
                                        type="text" 
                                        name="cardNumber" 
                                        placeholder="Card Number" 
                                        value={formData.cardNumber} 
                                        onChange={handleInputChange} 
                                        maxLength="19"
                                    />
                                    <div className="card-icons-inline">
                                        <span className={`card-icon visa ${formData.cardNumber.startsWith('4') ? 'visible' : ''}`}>Visa</span>
                                        <span className={`card-icon mc ${formData.cardNumber.startsWith('5') ? 'visible' : ''}`}>MC</span>
                                    </div>
                                </div>
                                <div className="card-meta-row">
                                    <div className="expiry-input-compact">
                                        <input 
                                            type="text" 
                                            name="expiryDate" 
                                            placeholder="MM/YY" 
                                            value={formData.expiryDate} 
                                            onChange={handleInputChange} 
                                            maxLength="5"
                                        />
                                    </div>
                                    <div className="cvv-input-compact">
                                        <input 
                                            type="password" 
                                            name="cvv" 
                                            placeholder="CVV" 
                                            value={formData.cvv} 
                                            onChange={handleInputChange}
                                            maxLength="4"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* UPI Option */}
                <div 
                    className={`payment-option-row ${formData.paymentMethod === "upi" ? 'active' : ''}`}
                    onClick={() => handleInputChange({ target: { name: 'paymentMethod', value: 'upi' }})}
                >
                    <div className="option-header">
                        <input type="radio" checked={formData.paymentMethod === "upi"} readOnly />
                        <div className="option-info">
                            <span className="option-title">UPI / QR Payment</span>
                            <span className="option-subtitle">Pay using any UPI App</span>
                        </div>
                    </div>
                    {formData.paymentMethod === "upi" && (
                        <div className="option-content expanded" onClick={(e) => e.stopPropagation()}>
                           <div className="upi-input-box">
                                <input 
                                    type="text" 
                                    name="upiId" 
                                    placeholder="Enter UPI ID (e.g. username@upi)" 
                                    value={formData.upiId} 
                                    onChange={handleInputChange} 
                                />
                                <p className="upi-help">Example: 9876543210@ybl, name@oksbi</p>
                           </div>
                        </div>
                    )}
                </div>

                {/* COD Option */}
                <div 
                    className={`payment-option-row ${formData.paymentMethod === "cod" ? 'active' : ''}`}
                    onClick={() => handleInputChange({ target: { name: 'paymentMethod', value: 'cod' }})}
                >
                    <div className="option-header">
                        <input type="radio" checked={formData.paymentMethod === "cod"} readOnly />
                        <div className="option-info">
                            <span className="option-title">Cash on Delivery</span>
                            <span className="option-subtitle">Pay when you receive your order</span>
                        </div>
                    </div>
                </div>
              </div>

              {formData.paymentMethod === "upi" && (
                <div className="card-details-fields">
                  <h3>UPI Direct</h3>
                  <input 
                    type="text" 
                    name="upiId" 
                    placeholder="Enter UPI ID (e.g. username@upi)" 
                    value={formData.upiId} 
                    onChange={handleInputChange} 
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn-place-order-premium"
              disabled={loading}
            >
              {loading ? "PROCESSING..." : "COMPLETE ORDER"}
            </button>
          </form>
        </div>

        <aside className="summary-box-premium">
          <h2>Order Summary</h2>

          <div className="checkout-item-list">
            {checkoutItems.map((item) => (
              <div key={item.id} className="checkout-item">
                <img src={item.image} alt={item.name} className="checkout-item-img" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                <div className="checkout-item-details">
                  <span className="checkout-item-name">{item.name}</span>
                  <div className="checkout-item-meta">
                    <span>Qty: {item.quantity}</span>
                    {item.size && <span className="item-size-badge">Size: {item.size}</span>}
                  </div>
                  <span className="checkout-item-price">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="checkout-total-footer">
            <div className="total-row">
              <span>Subtotal</span>
              <span>Rs. {checkoutTotal.toLocaleString()}</span>
            </div>
            <div className="total-row">
              <span>Shipping</span>
              <span>FREE</span>
            </div>
            <div className="total-row final">
              <span>Total</span>
              <span>Rs. {checkoutTotal.toLocaleString()}</span>
            </div>
          </div>
          
          <div style={{ marginTop: '30px', borderTop: '1px solid #ddd', paddingTop: '20px' }}>
             <p style={{ fontSize: '0.85rem', color: '#666', textAlign: 'center' }}>
                Secure SSL encrypted checkout. <FiCheckCircle style={{ color: '#10b981', marginLeft: '5px' }} />
             </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Checkout;
