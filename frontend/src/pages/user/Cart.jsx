import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiArrowRight, FiCheckCircle, FiAward, FiShield } from "react-icons/fi";
import "../styles/Cart.css";

function Cart() {
  const { cart, removeFromCart, updateQuantity, totalPrice, loading } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="cart-container">
        <h1>Shopping Cart</h1>
        <p>Please login to view your cart.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="cart-container">
        <h1>Shopping Cart</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="cart-empty-premium">
        <h2>Your Jewelry Box is Empty</h2>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <button onClick={() => navigate("/")} className="btn-shop-now">
          Discover Our Collections <FiArrowRight />
        </button>
      </div>
    );
  }

  const freeShippingThreshold = 999;
  const progress = Math.min((totalPrice / freeShippingThreshold) * 100, 100);
  const remaining = freeShippingThreshold - totalPrice;

  return (
    <div className="cart-container">
      <h1>Shopping Bag</h1>

      <div className="cart-layout">
        <div className="cart-items-section">
          {cart.map((item) => (
            <div key={item.id} className="cart-item-row">
              <div className="cart-item-image">
                 <img src={item.image} alt={item.name} crossOrigin="anonymous" referrerPolicy="no-referrer" />
              </div>
              <div className="cart-item-info">
                 <p className="cart-item-category">{item.category}</p>
                 <h4>{item.name}</h4>
                 <div className="cart-item-price">₹ {item.price.toLocaleString()}</div>
                 {item.size && (
                    <div className="cart-item-size-display">
                      Size: <span>{item.size}</span>
                    </div>
                  )}
                 
                 <div className="cart-item-controls">
                    <div className="qty-control">
                      <button onClick={() => { if (item.quantity > 1) updateQuantity(item.id, item.quantity - 1); }}><FiMinus /></button>
                      <input 
                        type="number" 
                        value={item.quantity} 
                        readOnly 
                      />
                      <button onClick={() => { if (item.quantity < (item.stock || 99)) updateQuantity(item.id, item.quantity + 1); }}><FiPlus /></button>
                    </div>
                    <button className="btn-remove-item" onClick={() => removeFromCart(item.id)}>Remove</button>
                 </div>
              </div>
              <div className="cart-item-total" style={{ fontWeight: '700', fontSize: '1.2rem' }}>
                ₹ {(item.price * item.quantity).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        <aside className="cart-summary-premium">
           <div className="shipping-progress-container">
              <p className="shipping-msg">
                {progress >= 100 
                  ? "🎊 Yay! You get FREE Shipping" 
                  : `Add ₹${remaining.toLocaleString()} more for FREE Shipping`}
              </p>
              <div className="shipping-bar-bg">
                 <div className="shipping-bar-fill" style={{ width: `${progress}%` }}></div>
              </div>
           </div>

           <div className="order-details">
              <h3>Order Summary</h3>
              <div className="detail-row">
                 <span>Subtotal</span>
                 <span>₹ {totalPrice.toLocaleString()}</span>
              </div>
              <div className="detail-row">
                 <span>Estimated Shipping</span>
                 <span>{totalPrice >= freeShippingThreshold ? "FREE" : "₹ 99"}</span>
              </div>
              <div className="detail-row total">
                 <span>Total</span>
                 <span>₹ {(totalPrice + (totalPrice >= freeShippingThreshold ? 0 : 99)).toLocaleString()}</span>
              </div>

              <button className="btn-checkout-premium" onClick={() => navigate("/checkout")}>
                PROCEED TO CHECKOUT <FiArrowRight />
              </button>

              <div className="trust-badges">
                <div title="Secure Payments"><FiCheckCircle size={20} /></div>
                <div title="Original Product"><FiAward size={20} /></div>
                <div title="Quality Assured"><FiShield size={20} /></div>
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
}

export default Cart;


