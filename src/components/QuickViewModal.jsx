import React, { useState } from 'react';
import './QuickViewModal.css';
import { CloseIcon, StarIcon, ShoppingBagIcon, CheckIcon } from './Icons';

export default function QuickViewModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow
}) {
  if (!product) return null;

  const [selectedSize, setSelectedSize] = useState(
    product.sizes[1] || product.sizes[0]
  );
  const [added, setAdded] = useState(false);

  // Format INR currency
  const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleAddToCart = () => {
    onAddToCart({ ...product, selectedSize });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () => {
    onBuyNow({ ...product, selectedSize });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="quickview-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <CloseIcon size={20} />
        </button>

        <div className="modal-grid">
          {/* Left Media */}
          <div className="modal-image-col">
            <img src={product.image} alt={product.name} className="modal-img" />
            <span
              className="modal-badge"
              style={{ backgroundColor: product.badgeColor || '#ef4444' }}
            >
              {product.tag}
            </span>
          </div>

          {/* Right Product Details */}
          <div className="modal-info-col">
            <span className="modal-brand">{product.brand}</span>
            <h2 className="modal-title">{product.name}</h2>

            <div className="modal-rating">
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    size={16}
                    fill={i < Math.floor(product.rating) ? '#fbbf24' : '#e2e8f0'}
                  />
                ))}
              </div>
              <span className="rating-score">{product.rating}</span>
              <span className="reviews-count">({product.reviews} Customer Reviews)</span>
            </div>

            <div className="modal-price-row">
              <span className="modal-price">{formatINR(product.price)}</span>
              <span className="modal-orig-price">{formatINR(product.originalPrice)}</span>
              <span className="modal-discount-tag">{product.discount}</span>
            </div>

            <p className="modal-desc">{product.description}</p>

            {/* Size Selector */}
            <div className="modal-size-block">
              <div className="size-header">
                <span>Select Shoe Size (UK):</span>
                <span className="size-guide-link">Size Guide</span>
              </div>
              <div className="modal-sizes-list">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    className={`modal-size-btn ${selectedSize === size ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    UK {size}
                  </button>
                ))}
              </div>
            </div>

            {/* In-Stock Indicator */}
            <div className="in-stock-row">
              <span className="stock-dot"></span>
              <span>Available in Stock • Ready to dispatch in 24 hours</span>
            </div>

            {/* Actions */}
            <div className="modal-actions-row">
              <button
                className={`btn-modal-cart ${added ? 'added' : ''}`}
                onClick={handleAddToCart}
              >
                {added ? (
                  <>
                    <CheckIcon size={18} /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBagIcon size={18} /> Add to Cart
                  </>
                )}
              </button>

              <button className="btn-modal-buynow" onClick={handleBuyNow}>
                Buy Now ⚡
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
