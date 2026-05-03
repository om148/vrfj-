import React from "react";
import { Link } from "react-router-dom";
import { 
  FiFacebook, 
  FiInstagram, 
  FiTwitter, 
  FiMail, 
  FiPhone, 
  FiMapPin,
  FiArrowRight
} from "react-icons/fi";
import "../styles/components/Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section brand">
          <h2 className="footer-brand-name">✨ VRFJ</h2>
          <p className="footer-description">
            Experience the elegance of timeless jewellery. Handcrafted with passion, 
            designed for your most precious moments.
          </p>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" title="Facebook"><FiFacebook /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" title="Instagram"><FiInstagram /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" title="Twitter"><FiTwitter /></a>
          </div>
        </div>

        <div className="footer-section links">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/"><FiArrowRight size={16} /> Home</Link></li>
            <li><Link to="/about-us"><FiArrowRight size={16} /> About Us</Link></li>
            <li><Link to="/orders"><FiArrowRight size={16} /> Order History</Link></li>
          </ul>
        </div>

        <div className="footer-section links">
          <h3>Customer Service</h3>
          <ul>
            <li><Link to="/profile"><FiArrowRight size={16} /> My Account</Link></li>
            <li><Link to="/wishlist"><FiArrowRight size={16} /> Wishlist</Link></li>
            <li><Link to="/cart"><FiArrowRight size={16} /> Shopping Cart</Link></li>
          </ul>
        </div>

        <div className="footer-section contact">
          <h3>Get In Touch</h3>
          <ul className="contact-list">
            <li><FiMapPin /> 123 Jewellery Street, Mumbai, India</li>
            <li><FiPhone /> +91 98765 43210</li>
            <li><FiMail /> support@vrfj.com</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} VRFJ Jewellery. All rights reserved.</p>
        <div className="footer-bottom-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
