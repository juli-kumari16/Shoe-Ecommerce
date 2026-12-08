import React from 'react';
import './BottomNavBar.css';
import {
  ShoppingBagIcon,
  HeartIcon,
  PackageIcon,
  TagIcon
} from './Icons';

export default function BottomNavBar({
  currentView,
  cartCount = 0,
  wishlistCount = 0,
  onGoHome,
  onOpenCategories,
  onOpenOrders,
  onOpenCart,
  onOpenWishlist
}) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Bottom Navigation">
      {/* 1. Home */}
      <button
        type="button"
        className={`bottom-nav-item ${currentView === 'home' ? 'active' : ''}`}
        onClick={onGoHome}
      >
        <span className="nav-item-icon">🏠</span>
        <span className="nav-item-label">Home</span>
      </button>

      {/* 2. Categories */}
      <button
        type="button"
        className="bottom-nav-item"
        onClick={onOpenCategories}
      >
        <TagIcon size={19} className="nav-svg-icon" />
        <span className="nav-item-label">Categories</span>
      </button>

      {/* 3. Orders */}
      <button
        type="button"
        className={`bottom-nav-item ${currentView === 'orders' ? 'active' : ''}`}
        onClick={onOpenOrders}
      >
        <PackageIcon size={19} className="nav-svg-icon" />
        <span className="nav-item-label">Orders</span>
      </button>

      {/* 4. Wishlist */}
      <button
        type="button"
        className="bottom-nav-item"
        onClick={onOpenWishlist}
      >
        <div className="icon-with-badge">
          <HeartIcon size={19} className="nav-svg-icon" />
          {wishlistCount > 0 && <span className="bottom-dot-badge"></span>}
        </div>
        <span className="nav-item-label">Wishlist</span>
      </button>

      {/* 5. Cart */}
      <button
        type="button"
        className="bottom-nav-item cart-bottom-item"
        onClick={onOpenCart}
      >
        <div className="icon-with-badge">
          <ShoppingBagIcon size={19} className="nav-svg-icon" />
          {cartCount > 0 && <span className="bottom-count-badge">{cartCount}</span>}
        </div>
        <span className="nav-item-label">Cart</span>
      </button>
    </nav>
  );
}
