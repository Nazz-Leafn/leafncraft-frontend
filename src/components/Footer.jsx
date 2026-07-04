import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <div className="footer-logo-mark">L</div>
            <span className="footer-logo-text">LeafnCraft</span>
          </div>
          <span className="footer-est">EST. 2026</span>
          <p className="footer-tagline">
            Crafting garments with precision and passion. Your vision, our expertise.
          </p>
          <div className="footer-social">
            <a href="#" className="social-btn" aria-label="Instagram">📸</a>
            <a href="#" className="social-btn" aria-label="WhatsApp">💬</a>
            <a href="#" className="social-btn" aria-label="Facebook">👍</a>
          </div>
        </div>

        <div className="footer-links-group">
          <h5>Services</h5>
          <Link to="/services?category=Custom Clothing">Custom Clothing</Link>
          <Link to="/services?category=Alterations">Alterations</Link>
          <Link to="/services?category=Embroidery">Embroidery</Link>
        </div>

        <div className="footer-links-group">
          <h5>Quick Links</h5>
          <Link to="/">Home</Link>
          <Link to="/services">Browse Services</Link>
          <Link to="/dashboard">My Orders</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div className="footer-links-group">
          <h5>Contact</h5>
          <p>📍 Jl. Barengkok, kab. Bogor</p>
          <p>📞 +62 857-7710-1576</p>
          <p>📧 leafn2005@gmail.com</p>
          <p>🕐 Mon–Fri, 9AM–6PM</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>© 2026 LeafnCraft. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
