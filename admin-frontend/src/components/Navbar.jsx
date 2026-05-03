import React from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiBell, FiUser, FiLogOut, FiHeart, FiShoppingCart } from "react-icons/fi";
import logo from "../assets/logo.png";
import "../styles/components/navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    // ... logic remains same ...
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src={logo} alt="Admin Logo" className="logo" />
        <h2>VR <span>FASHION</span></h2>
      </div>

      

      <div className="navbar-right">
        <div className="admin-profile-pill">
          <div className="avatar">A</div>
          <div className="profile-info">
            <span className="name">Admin User</span>
            <span className="role">Store Manager</span>
          </div>
        </div>
        <button onClick={handleLogout} className="logout-icon-btn" title="Sign Out">
          <FiLogOut />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;

