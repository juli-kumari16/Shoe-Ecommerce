import React, { useState } from 'react';
import './CartDrawer.css';
import { CloseIcon, TrashIcon, CheckIcon, ArrowRightIcon } from './Icons';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout
}) {
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Format INR currency
  const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const freeShippingThreshold = 2000;
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 199;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    const clean = couponCode.trim().toUpperCase();
    if (clean === 'SOLE20') {
      setDiscountPercent(20);
      setCouponSuccess('SOLE20 Applied! You saved 20% 🎉');
    } else if (clean === 'KICKS50') {
      setDiscountPercent(50);
      setCouponSuccess('KICKS50 Applied! Mega 50% discount 🎉');
    } else {
      setCouponError('Invalid coupon. Try using SOLE20 or KICKS50');
    }
  };

  const handleCheckout = () => {
    if (onProceedToCheckout) {
      onProceedToCheckout(cartItems);
      onClose();
    } else {
      setIsCheckingOut(true);
      setTimeout(() => {
        setIsCheckingOut(false);
        setOrderPlaced(true);
        onClearCart();
      }, 1200);
    }
  };

  const handleClose = () => {
    setOrderPlaced(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="cart-backdrop" onClick={handleClose}>
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-drawer-header">
          <div className="cart-title-row">
            <h3>Shopping Bag</h3>
            <span className="cart-items-count">({cartItems.length} items)</span>
          </div>
          <button className="close-drawer-btn" onClick={handleClose}>
            <CloseIcon size={20} />
          </button>
        </div>

        {orderPlaced ? (
          <div className="order-success-screen">
            <div className="success-badge">✓</div>
            <h3>Order Placed Successfully! 🎉</h3>
            <p>Aapka order confirm ho chuka hai. Delivery confirmation SMS & Email bhej diya gaya hai.</p>
            <div className="order-summary-pill">
              <span>Order ID: #ORD-{Math.floor(100000 + Math.random() * 900000)}</span>
              <span>Delivery within 2-3 business days</span>
            </div>
            <button className="btn-continue-shopping" onClick={handleClose}>
              Continue Shopping
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="empty-cart-view">
            <span className="empty-cart-icon">👟</span>
            <h4>Aapka Bag khali hai</h4>
            <p>Trending shoes collection dekhein aur apne pasandida shoes add karein!</p>
            <button className="btn-explore-shoes" onClick={handleClose}>
              Browse Trending Shoes
            </button>
          </div>
        ) : (
          <>
            {/* Free Shipping Meter */}
            <div className="shipping-meter-box">
              {subtotal >= freeShippingThreshold ? (
                <p className="free-shipping-earned">
                  🎉 Congratulations! You have unlocked <strong>Free Express Shipping!</strong>
                </p>
              ) : (
                <div className="shipping-needed-wrap">
                  <p>
                    Add <strong>{formatINR(freeShippingThreshold - subtotal)}</strong> more for <strong>Free Shipping</strong>
                  </p>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Items List */}
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} className="cart-item-row">
                  <img src={item.image} alt={item.name} className="cart-item-img" />

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <h4 className="cart-item-name">{item.name}</h4>
                      <button
                        className="btn-remove-item"
                        onClick={() => onRemoveItem(item.id, item.selectedSize)}
                        title="Remove shoe"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>

                    <div className="cart-item-meta">
                      <span className="meta-brand">{item.brand}</span>
                      <span className="meta-size">Size: UK {item.selectedSize}</span>
                    </div>

                    <div className="cart-item-bottom">
                      <div className="qty-controls">
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.id, item.selectedSize, item.quantity - 1)
                          }
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.id, item.selectedSize, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>

                      <span className="cart-item-price">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Code Section */}
            <div className="coupon-section">
              <form onSubmit={handleApplyCoupon} className="coupon-form">
                <input
                  type="text"
                  placeholder="Enter Coupon (e.g. SOLE20)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button type="submit">Apply</button>
              </form>
              {couponSuccess && <p className="coupon-msg success">{couponSuccess}</p>}
              {couponError && <p className="coupon-msg error">{couponError}</p>}
            </div>

            {/* Billing Summary */}
            <div className="cart-summary-footer">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="summary-row discount">
                  <span>Coupon Discount ({discountPercent}%)</span>
                  <span>- {formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Shipping</span>
                <span>
                  {shippingFee === 0 ? (
                    <strong style={{ color: '#16a34a' }}>FREE</strong>
                  ) : (
                    formatINR(shippingFee)
                  )}
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row grand-total">
                <span>Total Amount</span>
                <span>{formatINR(grandTotal)}</span>
              </div>

              <button
                className="btn-checkout"
                onClick={handleCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut ? (
                  <span>Processing Order...</span>
                ) : (
                  <>
                    Proceed to Checkout <ArrowRightIcon size={18} />
                  </>
                )}
              </button>

              <p className="checkout-trust-note">
                🔒 Safe & Secure 256-bit Encrypted Checkout
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
