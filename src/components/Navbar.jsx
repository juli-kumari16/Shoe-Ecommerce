import React, { useState, useRef, useEffect } from 'react';
import './Navbar.css';
import {
  SearchIcon,
  ShoppingBagIcon,
  HeartIcon,
  UserIcon,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  ArrowRightIcon
} from './Icons';
import { categoriesData } from '../data/shoesData';

export default function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenLogin,
  onSelectCategory,
  searchQuery,
  setSearchQuery,
  user,
  onGoHome,
  onOpenOrders,
  onOpenAdmin
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCategoryClick = (catId) => {
    if (onGoHome) onGoHome();
    if (onSelectCategory) onSelectCategory(catId);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    setTimeout(() => {
      const section = document.getElementById('trending-section');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleHomeClick = (e) => {
    e.preventDefault();
    if (onGoHome) onGoHome();
    if (onSelectCategory) onSelectCategory('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="site-header">
      {/* Top Announcement Bar */}
      <div className="announcement-bar">
        <div className="announcement-container">
          <div className="announcement-item">
            <span className="announcement-icon yellow">⚡</span>
            <span>
              <strong>FLASH SALE LIVE:</strong> Get Extra 20% OFF using coupon{' '}
              <strong><u>SOLE20</u></strong>
            </span>
          </div>

          <span className="announcement-pipe">|</span>

          <div className="announcement-item">
            <span className="announcement-icon red">🚚</span>
            <span>Free Express Shipping on orders above ₹1,499</span>
          </div>

          <span className="announcement-pipe">|</span>

          <div className="announcement-item">
            <span className="announcement-icon blue">🔄</span>
            <span>30 Days Hassle-Free Returns</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="main-navbar">
        <div className="navbar-container">
          {/* Mobile Menu Hamburger */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>

          {/* Left: Brand Logo */}
          <a href="#" className="brand-logo" onClick={handleHomeClick}>
            <span className="logo-shoe-icon">👟</span>
            <span className="logo-brand-text">
              SOLE<span className="text-vibe">VIBE</span>
            </span>
          </a>

          {/* Center Navigation Links */}
          <ul className="nav-menu">
            <li className="nav-item">
              <a
                href="#"
                className="nav-link nav-pill-active"
                onClick={handleHomeClick}
              >
                Home
              </a>
            </li>

            {/* Categories Dropdown Item */}
            <li
              className={`nav-item has-dropdown ${dropdownOpen ? 'open' : ''}`}
              ref={dropdownRef}
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                className="nav-link dropdown-toggle"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                Categories <ChevronDownIcon size={13} className="dropdown-arrow" />
              </button>

              {/* Mega / Rich Dropdown Menu */}
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <h4>Shop Footwear Categories</h4>
                    <span className="dropdown-subtitle">
                      Engineered for comfort, speed, and street style
                    </span>
                  </div>

                  <div className="dropdown-grid">
                    {categoriesData.map((cat) => (
                      <div
                        key={cat.id}
                        className="dropdown-card"
                        onClick={() => handleCategoryClick(cat.id)}
                      >
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="dropdown-card-img"
                        />
                        <div className="dropdown-card-info">
                          <span
                            className="dropdown-card-badge"
                            style={{ backgroundColor: cat.color }}
                          >
                            {cat.badge}
                          </span>
                          <span className="dropdown-card-title">{cat.name}</span>
                          <span className="dropdown-card-count">{cat.itemCount}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="dropdown-footer">
                    <button
                      className="view-all-cats-btn"
                      onClick={() => handleCategoryClick('all')}
                    >
                      View All Shoes <ArrowRightIcon size={14} />
                    </button>
                  </div>
                </div>
              )}
            </li>

            <li className="nav-item">
              <a
                href="#trending-section"
                className="nav-link"
                onClick={() => handleCategoryClick('sneakers')}
              >
                Sneakers
              </a>
            </li>

            <li className="nav-item">
              <a
                href="#trending-section"
                className="nav-link"
                onClick={() => handleCategoryClick('running')}
              >
                Running
              </a>
            </li>

            <li className="nav-item">
              <a
                href="#trending-section"
                className="nav-link"
                onClick={() => {
                  if (onGoHome) onGoHome();
                  setTimeout(() => {
                    const el = document.getElementById('trending-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                Trending
                <span className="badge-tag-hot">HOT</span>
              </a>
            </li>

            {/* My Orders Direct Nav Button */}
            <li className="nav-item">
              <button
                type="button"
                className="nav-link nav-orders-pill-btn"
                onClick={onOpenOrders}
                title="View My Orders"
              >
                📦 Orders
              </button>
            </li>
          </ul>

          {/* Right Section: Search Bar & Actions */}
          <div className="navbar-right-group">
            {/* Search Box */}
            <div className="navbar-search-pill">
              <SearchIcon size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search Jordan, Nike..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  title="Clear Search"
                >
                  <CloseIcon size={13} />
                </button>
              )}
            </div>

            {/* Wishlist Icon */}
            <button
              className="icon-action-btn wishlist-icon-btn"
              title="Wishlist"
              onClick={() => {
                if (onGoHome) onGoHome();
                setTimeout(() => {
                  const el = document.getElementById('trending-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
            >
              <HeartIcon size={20} />
              {wishlistCount > 0 && <span className="action-dot"></span>}
            </button>

            {/* Cart Icon with Red Count Badge */}
            <button
              className="icon-action-btn cart-icon-btn"
              onClick={onOpenCart}
              title="Shopping Bag"
            >
              <ShoppingBagIcon size={20} />
              <span className="cart-badge-number">
                {cartCount > 0 ? cartCount : 0}
              </span>
            </button>

            {/* Sign In / User Profile Pill Button */}
            <button
              className="btn-signin-pill"
              onClick={onOpenLogin}
              title={user ? `Signed in as ${user.name}` : 'Sign In / Sign Up'}
            >
              <UserIcon size={16} />
              <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="mobile-menu-drawer">
            <div className="mobile-search">
              <SearchIcon size={16} />
              <input
                type="text"
                placeholder="Search Jordan, Nike..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <ul className="mobile-links">
              <li>
                <a
                  href="#"
                  onClick={(e) => {
                    handleHomeClick(e);
                    setMobileMenuOpen(false);
                  }}
                >
                  Home
                </a>
              </li>
              <li>
                <button
                  className="mobile-cat-link mobile-orders-link"
                  onClick={() => {
                    if (onOpenOrders) onOpenOrders();
                    setMobileMenuOpen(false);
                  }}
                >
                  <span>📦 My Orders</span>
                  <span className="cat-pill">Track</span>
                </button>
              </li>
              <li className="mobile-section-title">Categories</li>
              {categoriesData.map((cat) => (
                <li key={cat.id}>
                  <button
                    className="mobile-cat-link"
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    <span>{cat.name}</span>
                    <span className="cat-pill">{cat.badge}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
