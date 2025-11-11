import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section footer-brand">
          <div className="footer-logo">
            <img src="/images/Logo-with-out-background.png" alt="IndiaFind" className="footer-logo-img" />
            <h3>IndiaFind</h3>
          </div>
          <p>Discover local businesses across India</p>
        </div>
        
        <div className="footer-section">
          <h4>Quick Links</h4>
          <Link to="/" className="footer-link">Home</Link>
          <Link to="/search" className="footer-link">Search</Link>
          <Link to="/about" className="footer-link">About Us</Link>
          <Link to="/contact" className="footer-link">Contact</Link>
        </div>
        
        <div className="footer-section">
          <h4>For Business</h4>
          <Link to="/register-business" className="footer-link">List Your Business</Link>
          <Link to="/pricing" className="footer-link">Pricing Plans</Link>
          <Link to="/login" className="footer-link">Business Login</Link>
        </div>
        
        <div className="footer-section">
          <h4>Contact Us</h4>
          <p>Email: support@indiafind.com</p>
          <p>Phone: +91 9876543210</p>
          <div className="social-links">
            <a href="#" className="social-link">Facebook</a>
            <a href="#" className="social-link">Twitter</a>
            <a href="#" className="social-link">Instagram</a>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2025 IndiaFind. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
