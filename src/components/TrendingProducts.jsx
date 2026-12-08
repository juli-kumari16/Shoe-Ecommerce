import React, { useState, useRef, useEffect } from 'react';
import './TrendingProducts.css';
import {
  StarIcon,
  HeartIcon,
  ShoppingBagIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from './Icons';

export default function TrendingProducts({
  products,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
  onBuyNow,
  onQuickView,
  wishlist,
  onToggleWishlist,
  onOpenProduct
}) {
  const [selectedSizes, setSelectedSizes] = useState({
    p4: 9,
    p5: 8,
    p6: 7,
    p7: 8,
    p3: 8,
    p1: 9,
    p2: 8,
    p8: 8,
    p9: 9,
    p10: 8
  });
  const [sortBy, setSortBy] = useState('featured');
  const [activeTab, setActiveTab] = useState('all');
  const [addedAnimation, setAddedAnimation] = useState({});
  const [isAutoScrollOn, setIsAutoScrollOn] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [activeDot, setActiveDot] = useState(0);

  const scrollContainerRef = useRef(null);

  // Sync activeTab when selectedCategory changes from outside
  useEffect(() => {
    if (selectedCategory && selectedCategory !== 'all') {
      setActiveTab(selectedCategory);
    } else {
      setActiveTab('all');
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [selectedCategory]);

  // Format INR currency
  const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCartClick = (product) => {
    const chosenSize = selectedSizes[product.id] || product.sizes[1] || product.sizes[0];
    onAddToCart({ ...product, selectedSize: chosenSize });

    setAddedAnimation((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedAnimation((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  const handleBuyNowClick = (product) => {
    const chosenSize = selectedSizes[product.id] || product.sizes[1] || product.sizes[0];
    onBuyNow({ ...product, selectedSize: chosenSize });
  };

  // Filter products by active tab & category
  const filteredProducts = products.filter((p) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'trending-sneakers') return p.category === 'sneakers';
    if (activeTab === 'new-arrivals') {
      return (
        p.tag === 'NEW ARRIVAL' ||
        p.tag === 'EXCLUSIVE' ||
        p.tag === 'TOP RATED' ||
        p.tag === 'SPEED PRO'
      );
    }
    if (activeTab === 'running') return p.category === 'running';
    if (activeTab === 'most-loved') {
      return p.rating >= 4.8 || p.tag === 'BESTSELLER';
    }
    return p.category === activeTab;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // featured
  });

  // Scroll handler to sync dots in real time (whether auto-scrolling or manual touch/drag)
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll > 10) {
      const ratio = container.scrollLeft / maxScroll;
      const dotIndex = Math.min(3, Math.max(0, Math.round(ratio * 3)));
      setActiveDot(dotIndex);
    }
  };

  // Scroll exactly ONE full card at a time (No half-cut cards!)
  const scrollOneCard = (direction = 1) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cards = container.querySelectorAll('.exact-shoe-card');
    if (!cards || cards.length === 0) return;

    const cardWidth = cards[0].getBoundingClientRect().width;
    const computedGap = parseFloat(window.getComputedStyle(container).gap) || 16;
    const stepDistance = cardWidth + computedGap;
    const maxScroll = container.scrollWidth - container.clientWidth;

    if (maxScroll <= 0) return;

    // Calculate current card index cleanly
    const currentIndex = Math.round(container.scrollLeft / stepDistance);
    const nextIndex = currentIndex + direction;

    if (direction > 0 && (container.scrollLeft >= maxScroll - 15 || nextIndex * stepDistance >= maxScroll + (cardWidth / 2))) {
      container.scrollTo({ left: 0, behavior: 'smooth' });
      setActiveDot(0);
    } else if (direction < 0 && (container.scrollLeft <= 15 || nextIndex < 0)) {
      container.scrollTo({ left: maxScroll, behavior: 'smooth' });
      setActiveDot(3);
    } else {
      const targetLeft = Math.min(maxScroll, Math.max(0, nextIndex * stepDistance));
      container.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  };

  const handleDotClick = (dotIdx) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 0) return;
    const targetLeft = (maxScroll / 3) * dotIdx;
    container.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setActiveDot(dotIdx);
  };

  // Discrete Card-by-Card Auto-Scroll Timer (Slides 1 full card every 3 seconds)
  useEffect(() => {
    if (!isAutoScrollOn || isHovered) return;

    const timer = setInterval(() => {
      scrollOneCard(1);
    }, 3200);

    return () => clearInterval(timer);
  }, [isAutoScrollOn, isHovered, sortedProducts]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (onSelectCategory) {
      onSelectCategory(tabId);
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      setActiveDot(0);
    }
  };

  const categoriesTabs = [
    { id: 'all', label: 'All Drops', icon: '田' },
    { id: 'trending-sneakers', label: 'Trending Sneakers', icon: '🔥' },
    { id: 'new-arrivals', label: 'New Arrivals', icon: '✨' },
    { id: 'running', label: 'Popular Running', icon: '🏃' },
    { id: 'most-loved', label: 'Most Loved', icon: '❤️' },
    { id: 'sports', label: 'Basketball', icon: '🏀' },
    { id: 'gym', label: 'Gym & Training', icon: '🏋️' },
    { id: 'casual', label: 'Casual', icon: '👞' },
    { id: 'formal', label: 'Formal', icon: '💼' }
  ];

  return (
    <section className="trending-section-custom" id="trending-section">
      {/* 1. Dark Atmospheric Header */}
      <div className="trending-dark-hero">
        <div className="trending-dark-container">
          {/* Left Title Group */}
          <div className="dark-title-col">
            <span className="trending-pill-badge">
              <span className="flame-ico">🔥</span> TRENDING NOW
            </span>
            <h2 className="trending-main-title">
              Trending <span className="title-red-accent">Kicks & Drops</span>
            </h2>
            <p className="trending-sub-desc">
              Explore trending sneakers, fresh arrivals & most loved silhouettes with live right-to-left auto-scroll.
            </p>
          </div>

          {/* Right 3 Inline Badges */}
          <div className="dark-perks-inline">
            <div className="perk-inline-item">
              <span className="perk-red-icon">🏅</span>
              <span>Latest Drops</span>
            </div>
            <span className="perk-inline-divider">|</span>
            <div className="perk-inline-item">
              <span className="perk-red-icon">🚚</span>
              <span>Fast Delivery</span>
            </div>
            <span className="perk-inline-divider">|</span>
            <div className="perk-inline-item">
              <span className="perk-red-icon">🛡️</span>
              <span>100% Original</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. White Content Container */}
      <div className="trending-content-body">
        <div className="trending-content-container">
          {/* Filter Tabs Bar */}
          <div className="trending-tabs-strip">
            {categoriesTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  className={`trend-pill-btn ${isActive ? 'active-red-pill' : ''}`}
                  onClick={() => handleTabChange(tab.id)}
                >
                  <span className="tab-pill-icon">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Controls Bar: Count, Auto-scroll Toggle, Arrows, Sort */}
          <div className="trending-controls-bar">
            {/* Left: Product count */}
            <span className="products-count-text">
              Showing 1 — {Math.min(10, sortedProducts.length)} of 48 products
            </span>

            {/* Right: Auto-scroll Switch, Arrows, Sort By */}
            <div className="controls-right-group">
              {/* Auto-scroll Toggle Switch */}
              <label className="autoscroll-toggle-wrap">
                <input
                  type="checkbox"
                  checked={isAutoScrollOn}
                  onChange={(e) => setIsAutoScrollOn(e.target.checked)}
                />
                <span className="toggle-switch-slider"></span>
                <span className="toggle-label-text">Auto-scroll</span>
              </label>

              {/* Navigation Arrows (Scrolls 1 full card cleanly) */}
              <div className="arrows-pair-group">
                <button
                  type="button"
                  className="arrow-circle-btn"
                  onClick={() => scrollOneCard(-1)}
                  aria-label="Previous Card"
                  title="Previous Card"
                >
                  <ChevronLeftIcon size={16} />
                </button>
                <button
                  type="button"
                  className="arrow-circle-btn"
                  onClick={() => scrollOneCard(1)}
                  aria-label="Next Card"
                  title="Next Card"
                >
                  <ChevronRightIcon size={16} />
                </button>
              </div>

              <span className="controls-pipe">|</span>

              {/* Sort By Dropdown */}
              <div className="sort-dropdown-wrap">
                <span className="sort-by-lbl">Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select-pill"
                >
                  <option value="featured">Featured & Trending</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Customer Rating</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. Horizontal Snapped Cards Track (No cut-off cards!) */}
          <div
            className="trending-cards-scroll-track"
            ref={scrollContainerRef}
            onScroll={handleScroll}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {sortedProducts.map((product) => {
              const isWishlisted = wishlist.includes(product.id);
              const currentSize =
                selectedSizes[product.id] || product.sizes[1] || product.sizes[0];
              const isAdded = addedAnimation[product.id];

              return (
                <div key={product.id} className="exact-shoe-card">
                  {/* Top Image Box */}
                  <div
                    className="card-top-image-wrap"
                    onClick={() => {
                      if (onOpenProduct) onOpenProduct(product);
                      else if (onQuickView) onQuickView(product);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="exact-card-img"
                      loading="lazy"
                    />

                    {/* Tag Badge on Top-Left */}
                    <span
                      className="exact-card-badge"
                      style={{ backgroundColor: product.badgeColor || '#dc2626' }}
                    >
                      {product.tag}
                    </span>

                    {/* Wishlist Heart on Top-Right */}
                    <button
                      type="button"
                      className={`exact-wishlist-btn ${isWishlisted ? 'wishlisted' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product.id);
                      }}
                      title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      <HeartIcon
                        size={16}
                        fill={isWishlisted ? '#dc2626' : 'none'}
                        className={isWishlisted ? 'filled-red-heart' : ''}
                      />
                    </button>
                  </div>

                  {/* Card Bottom Details */}
                  <div className="exact-card-body">
                    {/* Brand Row & Rating */}
                    <div className="exact-brand-row">
                      <span className="exact-brand-name">{product.brand}</span>
                      <div className="exact-rating-chip">
                        <StarIcon size={13} />
                        <span className="exact-rating-num">{product.rating}</span>
                        <span className="exact-rating-revs">({product.reviews})</span>
                      </div>
                    </div>

                    {/* Shoe Title */}
                    <h3
                      className="exact-shoe-title"
                      onClick={() => {
                        if (onOpenProduct) onOpenProduct(product);
                        else if (onQuickView) onQuickView(product);
                      }}
                      title={product.name}
                    >
                      {product.name}
                    </h3>

                    {/* Price Row */}
                    <div className="exact-price-row">
                      <span className="exact-current-price">
                        {formatINR(product.price)}
                      </span>
                      <span className="exact-orig-price">
                        {formatINR(product.originalPrice)}
                      </span>
                      <span className="exact-discount-tag">{product.discount}</span>
                    </div>

                    {/* Sizes Row */}
                    <div className="exact-size-row">
                      <span className="exact-size-label">Size (UK):</span>
                      <div className="exact-size-chips-wrap">
                        {product.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            className={`exact-size-chip ${
                              currentSize === size ? 'selected-black-chip' : ''
                            }`}
                            onClick={() => handleSizeSelect(product.id, size)}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="exact-card-btns-row">
                      {/* Add to Cart Button */}
                      <button
                        type="button"
                        className={`exact-btn-cart ${isAdded ? 'added-feedback' : ''}`}
                        onClick={() => handleAddToCartClick(product)}
                      >
                        {isAdded ? (
                          <>
                            <CheckIcon size={14} /> Added!
                          </>
                        ) : (
                          <>
                            <ShoppingBagIcon size={14} /> Add to Cart
                          </>
                        )}
                      </button>

                      {/* Buy Now Button */}
                      <button
                        type="button"
                        className="exact-btn-buynow"
                        onClick={() => handleBuyNowClick(product)}
                      >
                        Buy Now ⚡
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4. Bottom Pagination Indicator Dots */}
          <div className="trending-bottom-dots">
            {[0, 1, 2, 3].map((dotIdx) => (
              <button
                key={dotIdx}
                className={`trend-indicator-dot ${dotIdx === activeDot ? 'active-red-dot' : ''}`}
                onClick={() => handleDotClick(dotIdx)}
                aria-label={`Page ${dotIdx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
