import React, { useState, useEffect } from 'react';
import './PromoBanner.css';
import { ArrowRightIcon, CheckIcon } from './Icons';

export default function PromoBanner({ onSelectCategory }) {
  // Live Countdown Timer for Limited Time Deals
  const [timeLeft, setTimeLeft] = useState({
    hours: 8,
    minutes: 42,
    seconds: 15
  });

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 12, minutes: 0, seconds: 0 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('FIRST40');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShopNow = () => {
    onSelectCategory('all');
    const target = document.getElementById('trending-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formatNumber = (num) => String(num).padStart(2, '0');

  return (
    <section className="promo-banner-section" id="special-offers">
      <div className="promo-container">
        <div className="promo-card">
          {/* Left / Top Info */}
          <div className="promo-text-side">
            <div className="promo-badges-wrap">
              <span className="badge-promo-flame">🔥 LIMITED TIME DEALS</span>
              <span className="badge-discount-mega">FLAT 40% OFF</span>
            </div>

            <h2 className="promo-heading">
              Exclusive Summer Flash Drop: <span>Flat 40% OFF</span> on Top Kicks
            </h2>

            <p className="promo-sub">
              Grab authentic Nike, Jordan, Adidas, and New Balance releases at unbeatable sale prices before the timer hits zero!
            </p>

            {/* Countdown Timer */}
            <div className="deals-timer-wrap">
              <span className="timer-title">⚡ Deal Ends In:</span>
              <div className="timer-boxes">
                <div className="timer-box">
                  <span className="time-val">{formatNumber(timeLeft.hours)}</span>
                  <span className="time-lbl">Hours</span>
                </div>
                <span className="time-colon">:</span>
                <div className="timer-box">
                  <span className="time-val">{formatNumber(timeLeft.minutes)}</span>
                  <span className="time-lbl">Mins</span>
                </div>
                <span className="time-colon">:</span>
                <div className="timer-box">
                  <span className="time-val">{formatNumber(timeLeft.seconds)}</span>
                  <span className="time-lbl">Secs</span>
                </div>
              </div>
            </div>

            {/* First Order Discount Voucher */}
            <div className="first-order-voucher">
              <div className="voucher-info">
                <span className="voucher-icon">🎁</span>
                <div className="voucher-text">
                  <strong>First Order Discount:</strong>
                  <span>Use code <code>FIRST40</code> for instant extra discount!</span>
                </div>
              </div>

              <button
                type="button"
                className="btn-copy-code"
                onClick={handleCopyCode}
                title="Copy Coupon Code"
              >
                {copied ? (
                  <>
                    <CheckIcon size={14} /> Copied!
                  </>
                ) : (
                  'Copy Code'
                )}
              </button>
            </div>

            {/* Shop Now CTA */}
            <div className="promo-cta-row">
              <button className="btn-promo-shop" onClick={handleShopNow}>
                Shop Now <ArrowRightIcon size={18} />
              </button>
              <span className="promo-terms">*Applicable on all eligible catalog sneakers</span>
            </div>
          </div>

          {/* Right Product Graphic */}
          <div className="promo-image-side">
            <div className="promo-graphic-box">
              <img
                src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=85"
                alt="Limited Time Deal Shoe"
                className="promo-shoe-img"
              />
              <div className="badge-float-discount">
                <span className="float-percent">40%</span>
                <span className="float-label">OFF</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
