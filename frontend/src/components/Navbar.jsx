import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import {
  FiSearch, FiShoppingBag, FiHeart, FiUser,
  FiMenu, FiX, FiChevronDown, FiLogOut,
  FiPackage, FiSettings
} from "react-icons/fi";
import logo from "../assets/icons/logo.png";
import axios from "axios";
import NotificationTray from "./NotificationTray";
import "../styles/components/Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const { totalQuantity } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const isCheckoutPage = location.pathname === "/checkout";
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    // Fetch categories for menu
    axios.get(`${API}/api/categories`)
      .then(res => setCategories(res.data || []))
      .catch(err => console.log("Nav categories fetch failed", err));

    // Fetch dynamic occasions for hover menu
    axios.get(`${API}/api/products/occasions`)
      .then(res => {
        const rawOccs = res.data || [];
        const uniqueOccs = [...new Set(rawOccs.map(occ => occ.trim()))].filter(Boolean);
        setOccasions(uniqueOccs);
      })
      .catch(err => console.log("Nav occasions fetch failed", err));

    return () => window.removeEventListener("scroll", handleScroll);
  }, [API]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category/all?search=${encodeURIComponent(searchQuery)}`);
      setMobileMenu(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const closeMobile = () => setMobileMenu(false);
  const isActive = (path) => location.pathname === path;

  // close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      <div className="navbar-container">
        {/* ===== TOP BAR ===== */}
        <div className="top-bar">
          <div className="top-bar-left">
            <span>FREE SHIPPING ON ORDERS ABOVE Rs.999</span>
          </div>
          <div className="top-bar-right">
            <Link to="/about-us">Our Story</Link>
            <Link to="/contact-us">Contact</Link>
          </div>
        </div>

        <nav className={`navbar pro-navbar ${scrolled ? 'navbar-scrolled' : ''}`}>

          <div className="navbar-left">
            {!mobileMenu && (
              <Link to="/" className="nav-brand-flex">
                <img src={logo} alt="VRFJ" className="logo" />
                <h2>VR <span>FASHION</span></h2>
              </Link>
            )}
          </div>

          {/* CENTER ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Search */}
          <form className="navbar-search-pro" onSubmit={handleSearch}>
            <FiSearch />
            <input
              id="nav-search-input"
              name="q"
              type="text"
              placeholder="Search for premium jewellery..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search"
            />
          </form>

          {/* RIGHT ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Actions */}
          <div className="navbar-right">
            <div className="nav-actions-icons">
              <NotificationTray />
              <Link to="/wishlist" className="nav-icon-link" title="Wishlist">
                <FiHeart />
              </Link>
              <Link to="/cart" className="nav-icon-link nav-cart-link" title="Cart">
                <FiShoppingBag />
                {totalQuantity > 0 && <span className="badge">{totalQuantity}</span>}
              </Link>
            </div>

            {!user ? (
              <Link to="/login" className="btn-signin-premium" style={{
                background: 'var(--primary-color)',
                color: 'white',
                padding: '8px 20px',
                borderRadius: '50px',
                fontSize: '13px',
                fontWeight: '600'
              }}>Sign In</Link>
            ) : (
              <div className="account-dropdown" ref={dropdownRef}>
                <div
                  className="admin-profile-pill"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <div className="nav-avatar">
                    {(user.displayName || user.email || "U")[0].toUpperCase()}
                  </div>
                  <div className="nav-profile-info">
                    <span className="name">{user.displayName?.split(" ")[0] || "User"}</span>
                    <span className="role">Verified Member</span>
                  </div>
                  <FiChevronDown className={`chevron ${showDropdown ? "open" : ""}`} />
                </div>

                {showDropdown && (
                  <div className="dropdown-menu" onClick={() => setShowDropdown(false)}>
                    <div className="dropdown-row">
                      <Link to="/profile" className="dropdown-item"><FiUser /><span>Profile</span></Link>
                      <Link to="/orders" className="dropdown-item"><FiPackage /><span>Orders</span></Link>
                      <Link to="/wishlist" className="dropdown-item"><FiHeart /><span>Wishlist</span></Link>
                    </div>
                    {user.role === 'admin' && (
                      <Link to="/admin/dashboard" className="dropdown-item admin-link">
                        <FiSettings /> Admin Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout} className="dropdown-logout-btn">
                      <FiLogOut /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            <button className="mobile-menu-btn" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </nav>

        {/* ===== CATEGORY MENU BAR ===== */}
        {!isCheckoutPage && (
          <div className={`menu-bar-modern ${scrolled ? 'fixed' : ''}`}>
            <div className="menu-bar-inner">
              {categories.slice(0, 8).map(cat => (
                <Link
                  key={cat.id || cat._id}
                  to={`/category/${cat.name.toLowerCase()}`}
                  className={location.pathname === `/category/${cat.name.toLowerCase()}` ? "active" : ""}
                >
                  {cat.name}
                </Link>
              ))}
              <Link to="/category/all" className={isActive("/category/all") ? "active" : ""}>Shop All</Link>

              <Link to="/happy-customers" className={isActive("/happy-customers") ? "active" : ""}>Happy Customers </Link>
            </div>
          </div>
        )}
      </div>

      {/* ===== MOBILE MENU ===== */}
      {mobileMenu && (
        <div className="mobile-menu" style={{ top: scrolled ? '80px' : '90px' }}>
          <form className="mobile-search" onSubmit={handleSearch}>
            <FiSearch />
            <label htmlFor="mobile-search-input" className="sr-only">Search</label>
            <input
              id="mobile-search-input"
              name="q"
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          <Link to="/" onClick={closeMobile}>Home</Link>
          <Link to="/category/all" onClick={closeMobile}>All Products</Link>
          <Link to="/about-us" onClick={closeMobile}>About Us</Link>
          <Link to="/contact-us" onClick={closeMobile}>Contact Us</Link>
          {user ? (
            <>
              <div className="mobile-divider" />
              <Link to="/orders" onClick={closeMobile}>My Orders</Link>
              <Link to="/wishlist" onClick={closeMobile}>My Wishlist</Link>
              <Link to="/profile" onClick={closeMobile}>My Profile</Link>
              {user.role === 'admin' && (
                <Link to="/admin/dashboard" onClick={closeMobile} className="mobile-admin-link">
                  Admin Dashboard
                </Link>
              )}
              <button onClick={handleLogout} className="mobile-logout">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={closeMobile} className="mobile-signin">Sign In</Link>
          )}
        </div>
      )}
    </>
  );
}

export default Navbar;


