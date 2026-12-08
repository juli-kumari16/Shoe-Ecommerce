import React, { useState, useEffect } from 'react';
import './ProductDetails.css';
import {
  StarIcon,
  HeartIcon,
  ShoppingBagIcon,
  TruckIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  CheckIcon,
  ArrowRightIcon,
  ChevronLeftIcon
} from './Icons';
import { productsData } from '../data/shoesData';

export default function ProductDetails({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  wishlist,
  onToggleWishlist,
  onSelectProduct
}) {
  const [selectedSize, setSelectedSize] = useState(
    product?.sizes ? product.sizes[1] || product.sizes[0] : 8
  );
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product?.image);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState('');

  // Scroll to top when product changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product) {
      setSelectedSize(product.sizes ? product.sizes[1] || product.sizes[0] : 8);
      setSelectedImage(product.image);
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const isWishlisted = wishlist?.includes(product.id);

  // Currency formatter
  const formatINR = (amt) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt);

  // Gallery images (Main + stylized complementary angles)
  const galleryImages = [
    product.image,
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80'
  ];

  // Add to cart handler
  const handleAddToCartClick = () => {
    onAddToCart({
      ...product,
      selectedSize,
      quantity
    });
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1600);
  };

  // Buy now handler
  const handleBuyNowClick = () => {
    onBuyNow({
      ...product,
      selectedSize,
      quantity
    });
  };

  // Pincode delivery check
  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.trim().length === 6) {
      setPincodeStatus('Express Delivery available! Delivery by tomorrow evening 🚀');
    } else {
      setPincodeStatus('Kripya 6-digit valid pincode darj karein.');
    }
  };

  // Related products
  const relatedProducts = productsData
    .filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);

  return (
    <div className="product-details-page">
      {/* Breadcrumb & Back Row */}
      <div className="details-top-nav">
        <div className="details-container nav-split">
          <button className="back-store-btn" onClick={onBack}>
            <ChevronLeftIcon size={18} />
            <span>Back to Store / Collection</span>
          </button>

          <div className="breadcrumb-trail">
            <span>Home</span> / <span>Footwear</span> / <span>{product.brand}</span> /{' '}
            <strong className="active-trail">{product.name}</strong>
          </div>
        </div>
      </div>

      <div className="details-container main-grid-layout">
        {/* ========================================= */}
        {/* LEFT COLUMN: Gallery & Main Image View    */}
        {/* ========================================= */}
        <div className="details-gallery-col">
          {/* Main Large Visual Showcase */}
          <div className="main-display-box">
            <img
              src={selectedImage || product.image}
              alt={product.name}
              className="display-hero-img"
            />

            {/* Top-Left Tag Badge */}
            {product.tag && (
              <span
                className="details-badge"
                style={{ backgroundColor: product.badgeColor || '#dc2626' }}
              >
                {product.tag}
              </span>
            )}

            {/* Top-Right Wishlist Heart */}
            <button
              type="button"
              className={`details-wish-btn ${isWishlisted ? 'wish-active' : ''}`}
              onClick={() => onToggleWishlist(product.id)}
              title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <HeartIcon
                size={20}
                fill={isWishlisted ? '#dc2626' : 'none'}
                className={isWishlisted ? 'heart-filled-red' : ''}
              />
            </button>
          </div>

          {/* Thumbnails Row */}
          <div className="thumbnails-row">
            {galleryImages.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                className={`thumb-btn ${selectedImage === imgUrl ? 'thumb-active' : ''}`}
                onClick={() => setSelectedImage(imgUrl)}
              >
                <img src={imgUrl} alt={`Angle ${idx + 1}`} />
              </button>
            ))}
          </div>

          {/* Trust Guarantees Strip */}
          <div className="details-perks-box">
            <div className="detail-perk-item">
              <ShieldCheckIcon size={22} className="perk-ico" />
              <div>
                <strong>100% Authentic</strong>
                <span>Direct from Brand</span>
              </div>
            </div>

            <div className="detail-perk-item">
              <TruckIcon size={22} className="perk-ico" />
              <div>
                <strong>Free Express Shipping</strong>
                <span>Orders above ₹1,499</span>
              </div>
            </div>

            <div className="detail-perk-item">
              <RotateCcwIcon size={22} className="perk-ico" />
              <div>
                <strong>30-Day Easy Returns</strong>
                <span>No Questions Asked</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* RIGHT COLUMN: Product Details & Actions   */}
        {/* ========================================= */}
        <div className="details-info-col">
          {/* Brand & Stock Status */}
          <div className="info-top-row">
            <span className="info-brand-tag">{product.brand}</span>
            <span className="in-stock-pill">● In Stock & Ready to Dispatch</span>
          </div>

          {/* Main Title */}
          <h1 className="info-product-title">{product.name}</h1>

          {/* Ratings & Reviews */}
          <div className="info-ratings-row">
            <div className="info-stars-badge">
              <StarIcon size={14} />
              <span>{product.rating}</span>
            </div>
            <span className="reviews-count-text">
              ({product.reviews || 440} Verified Customer Reviews)
            </span>
            <span className="info-verified-tag">✓ Verified Authentic</span>
          </div>

          {/* Price Row */}
          <div className="info-price-card">
            <div className="price-main-line">
              <span className="info-price-current">{formatINR(product.price)}</span>
              {product.originalPrice && (
                <span className="info-price-original">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {product.discount && (
                <span className="info-price-discount">{product.discount}</span>
              )}
            </div>
            <p className="taxes-note">Inclusive of all taxes & free express shipping</p>
          </div>

          {/* Description */}
          <p className="info-description">
            {product.description ||
              'A landmark silhouette designed for elite comfort and unbeatable street presence. Features high-grade materials, premium cushioned sole, and iconic branding.'}
          </p>

          <hr className="info-divider" />

          {/* Size Selector */}
          <div className="info-size-section">
            <div className="size-header-row">
              <span className="size-title-lbl">
                Select Size (UK / India): <strong>UK {selectedSize}</strong>
              </span>
              <span className="size-guide-link">📏 Size Guide</span>
            </div>

            <div className="size-chips-grid">
              {(product.sizes || [6, 7, 8, 9, 10, 11]).map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-chip-box ${selectedSize === size ? 'chip-active' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  <span className="chip-uk">UK</span>
                  <span className="chip-num">{size}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="info-qty-row">
            <span className="qty-label">Quantity:</span>
            <div className="qty-counter-box">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                −
              </button>
              <span className="qty-val">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              >
                +
              </button>
            </div>
          </div>

          {/* DUAL ACTION BUTTONS (Add to Cart & Buy Now) */}
          <div className="details-actions-row">
            {/* Add To Cart */}
            <button
              type="button"
              className={`btn-details-cart ${addedAnimation ? 'cart-added' : ''}`}
              onClick={handleAddToCartClick}
            >
              {addedAnimation ? (
                <>
                  <CheckIcon size={18} /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingBagIcon size={18} /> Add to Cart
                </>
              )}
            </button>

            {/* Buy Now (Direct to Address & Payment) */}
            <button
              type="button"
              className="btn-details-buynow"
              onClick={handleBuyNowClick}
            >
              Buy Now ⚡
            </button>
          </div>

          {/* Pincode Delivery Check */}
          <div className="delivery-pincode-card">
            <h4>Check Delivery Date & Cash on Delivery:</h4>
            <form onSubmit={handleCheckPincode} className="pincode-form">
              <input
                type="text"
                placeholder="Enter 6-digit Pincode"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              />
              <button type="submit">Check</button>
            </form>
            {pincodeStatus && (
              <p
                className={`pincode-status ${
                  pincodeStatus.includes('tomorrow') ? 'status-green' : 'status-warn'
                }`}
              >
                {pincodeStatus}
              </p>
            )}
          </div>

          {/* Specifications Accordion */}
          <div className="specifications-box">
            <h4 className="specs-title">Product Specifications</h4>
            <div className="specs-grid">
              <div className="spec-row">
                <span className="spec-key">Sole Material:</span>
                <span className="spec-val">Anti-Skid Air Rubber</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Upper Material:</span>
                <span className="spec-val">Full-Grain Leather & Breathable Mesh</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Fastening:</span>
                <span className="spec-val">Lace-Up</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Ideal For:</span>
                <span className="spec-val">Streetwear, Casual & Lifestyle</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Country of Origin:</span>
                <span className="spec-val">India / Imported</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* RELATED SHOES SECTION                    */}
      {/* ========================================= */}
      {relatedProducts.length > 0 && (
        <section className="related-shoes-section">
          <div className="details-container">
            <div className="related-header">
              <h3 className="related-title">
                Complete Your Drip: <span>Similar Kicks</span>
              </h3>
              <p>Explore other popular silhouettes in this category</p>
            </div>

            <div className="related-grid">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  className="related-shoe-card"
                  onClick={() => onSelectProduct(rel)}
                >
                  <div className="related-img-wrap">
                    <img src={rel.image} alt={rel.name} />
                    <span className="rel-brand">{rel.brand}</span>
                  </div>
                  <div className="related-body">
                    <h4 className="rel-name">{rel.name}</h4>
                    <div className="rel-price-line">
                      <span className="rel-current">{formatINR(rel.price)}</span>
                      <span className="rel-orig">{formatINR(rel.originalPrice)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
