/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadWishlistFromFirestore = useCallback(async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const waitlistRef = doc(db, "wishlists", user.id);
            const snap = await getDoc(waitlistRef);
            if (snap.exists()) {
                setWishlist(snap.data().items || []);
            } else {
                setWishlist([]);
            }
        } catch (err) {
            console.error("Wishlist load error:", err);
            setWishlist([]);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (user === undefined) return;
        if (user) {
            loadWishlistFromFirestore();
        } else {
            setWishlist([]);
            setLoading(false);
        }
    }, [user, loadWishlistFromFirestore]);

    const saveWishlistToFirestore = async (items) => {
        if (!user?.id) return;
        try {
            await setDoc(doc(db, "wishlists", user.id), {
                items,
                updatedAt: new Date(),
            });
        } catch (err) {
            console.error("Wishlist save error:", err);
        }
    };

    const addToWishlist = (product) => {
        if (!user) {
            toast.warning("Please login first");
            return;
        }
        const updated = [...wishlist];
        const existing = updated.find((i) => i.id === product.id);
        if (!existing) {
            updated.push(product);
            setWishlist(updated);
            saveWishlistToFirestore(updated);
        }
    };

    const removeFromWishlist = (id) => {
        if (!user) return;
        const updated = wishlist.filter((i) => i.id !== id);
        setWishlist(updated);
        saveWishlistToFirestore(updated);
    };

    const isInWishlist = (id) => {
        return wishlist.some((i) => i.id === id);
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlist,
                loading,
                addToWishlist,
                removeFromWishlist,
                isInWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => useContext(WishlistContext);
