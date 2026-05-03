/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPrice, setTotalPrice] = useState(0);

  const loadCartFromFirestore = useCallback(async () => {
    if (!user?.id) {
        setLoading(false);
        return;
    }
    setLoading(true);
    try {
      const cartRef = doc(db, "carts", user.id);
      const snap = await getDoc(cartRef);

      if (snap.exists()) {
        setCart(snap.data().items || []);
      } else {
        setCart([]);
      }
    } catch (err) {
      console.error("Cart load error:", err);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user === undefined) return;

    if (user) {
      loadCartFromFirestore();
    } else {
      setCart([]);
      setLoading(false);
    }
  }, [user, loadCartFromFirestore]);

  useEffect(() => {
    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    setTotalPrice(total);
  }, [cart]);

  const saveCartToFirestore = async (items) => {
    if (!user?.id) return;

    try {
      await setDoc(doc(db, "carts", user.id), {
        items,
        updatedAt: new Date(),
      });
    } catch (err) {
      console.error("Cart save error:", err);
    }
  };

  const addToCart = (product, qty = 1) => {
    if (!user) {
      toast.warning("Please login first");
      return;
    }

    const updated = [...cart];
    // Find item with same ID AND same Size
    const existingIndex = updated.findIndex((i) => i.id === product.id);

    if (existingIndex > -1) {
      updated[existingIndex].quantity += qty;
    } else {
      updated.push({ ...product, quantity: qty });
    }

    setCart(updated);
    saveCartToFirestore(updated);
  };

  const removeFromCart = (id) => {
    const updated = cart.filter((i) => i.id !== id);
    setCart(updated);
    saveCartToFirestore(updated);
  };

  const updateQuantity = (id, qty) => {
    if (qty <= 0) return removeFromCart(id);

    const updated = cart.map((i) =>
      i.id === id ? { ...i, quantity: qty } : i
    );

    setCart(updated);
    saveCartToFirestore(updated);
  };

  const clearCart = () => {
    setCart([]);
    saveCartToFirestore([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        totalPrice,
        totalQuantity: cart.reduce((sum, item) => sum + item.quantity, 0),
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
