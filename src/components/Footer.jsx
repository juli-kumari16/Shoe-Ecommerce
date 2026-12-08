import React, { useState } from 'react';
import './Footer.css';
import { ArrowRightIcon } from './Icons';

export default function Footer({ onSelectCategory }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="site-footer">
      {/* Newsletter Promo Box */}
      <div className="newsletter-section">
        <div className="newsletter-container">
          <div className="newsletter-text">
            <span className="newsletter-pill">⚡ JOIN SOLE CLUB</span>
            <h3>Get ₹500 Off Your First Order</h3>
            <p>Subscribe for exclusive drop alerts, secret discount codes, and VIP sneaker releases.</p>
          </div>

          <form onSubmit={handleSubscribe} className="newsletter-form">
            {subscribed ? (
              <p className="newsletter-success">
                🎉 Thanks for subscribing! Check your inbox for the ₹500 voucher code.
              </p>
            ) : (
              <div className="subscribe-input-group">
                <input
                  type="email"
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit">
                  Subscribe <ArrowRightIcon size={16} />
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="footer-main">
        <div className="footer-container">
          {/* Brand Info Column */}
          <div className="footer-col brand-col">
            <div className="footer-logo">
              <span className="logo-icon">👟</span>
              <span className="logo-name">SOLE<strong>VIBE</strong></span>
            </div>
            <p className="brand-manifesto">
              India's premier destination for authenticated premium sneakers, high-performance running shoes, and timeless handcrafted leather footwear.
            </p>
            <div className="store-hotline">
              <span className="hotline-label">Customer Support Hotline:</span>
              <span className="hotline-number">1800-266-SOLE (Toll Free)</span>
              <span className="hotline-hours">Mon - Sat | 9:00 AM - 9:00 PM</span>
            </div>
          </div>

          {/* Shop Column */}
          <div className="footer-col">
            <h4 className="footer-heading">Shop Collections</h4>
            <ul className="footer-links">
              <li><a href="#trending-section" onClick={() => onSelectCategory('sneakers')}>Streetwear Sneakers</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('running')}>Performance Running</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('sports')}>Basketball Kicks</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('gym')}>Gym & Workout Trainers</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('casual')}>Everyday Casuals</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('slides')}>Slides & Comfort Slip-ons</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('formal')}>Classic Loafers & Formal</a></li>
              <li><a href="#trending-section" onClick={() => onSelectCategory('boots')}>Rugged Outdoor Boots</a></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="footer-col">
            <h4 className="footer-heading">Customer Care</h4>
            <ul className="footer-links">
              <li><a href="#" onClick={(e) => e.preventDefault()}>Track My Order</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Shipping & Delivery Policy</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Easy 30-Day Returns</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Comprehensive Size Chart</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>100% Authenticity Guarantee</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Frequently Asked Questions</a></li>
            </ul>
          </div>

          {/* Company & Social */}
          <div className="footer-col">
            <h4 className="footer-heading">Connect With Us</h4>
            <p className="social-intro">Follow our social drops for sneaker restocks & giveaways:</p>
            <div className="social-links-grid">
              <a href="#" className="social-pill" onClick={(e) => e.preventDefault()}>📷 Instagram</a>
              <a href="#" className="social-pill" onClick={(e) => e.preventDefault()}>🎥 YouTube</a>
              <a href="#" className="social-pill" onClick={(e) => e.preventDefault()}>💬 Discord</a>
              <a href="#" className="social-pill" onClick={(e) => e.preventDefault()}>🐦 X / Twitter</a>
            </div>
            <div className="payment-badges-wrap">
              <span className="pay-tag">Safe Payments:</span>
              <div className="pay-methods">
                <span className="pay-badge">UPI</span>
                <span className="pay-badge">RuPay</span>
                <span className="pay-badge">Visa</span>
                <span className="pay-badge">Mastercard</span>
                <span className="pay-badge">COD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom-bar">
        <div className="footer-bottom-container">
          <p>© 2026 SOLEVIBE Footwear Pvt Ltd. All rights reserved.</p>
          <div className="bottom-legal-links">
            <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
            <span>•</span>
            <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a>
            <span>•</span>
            <a href="#" onClick={(e) => e.preventDefault()}>Security & Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
