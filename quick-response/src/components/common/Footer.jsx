import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>LocalBiz</h3>
          <p>Discover local businesses in your area</p>
        </div>
        
        <div className="footer-section">
          <h4>Quick Links</h4>
          <Link to="/about" className="footer-link">About Us</Link>
          <Link to="/contact" className="footer-link">Contact</Link>
          <Link to="/terms" className="footer-link">Terms & Conditions</Link>
          <Link to="/privacy" className="footer-link">Privacy Policy</Link>
        </div>
        
        <div className="footer-section">
          <h4>For Business</h4>
          <Link to="/register-business" className="footer-link">List Your Business</Link>
          <Link to="/pricing" className="footer-link">Pricing</Link>
          <Link to="/login" className="footer-link">Business Login</Link>
        </div>
        
        <div className="footer-section">
          <h4>Contact Us</h4>
          <p>Email: support@localbiz.com</p>
          <p>Phone: +91 9876543210</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2025 LocalBiz. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
