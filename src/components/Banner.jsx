import React, { useState, useEffect } from 'react';
import './Banner.css';
import Banner1 from '../assets/Banner1.png';
import Banner2 from '../assets/Banner2.png';
import Banner3 from '../assets/Banner3.png';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  TruckIcon,
  RotateCcwIcon
} from './Icons';

// 3 Custom Hero Slides using Banner1.png, Banner2.png, Banner3.png
export const heroSlidesData = [
  {
    id: 1,
    image: Banner1,
    tag: 'LIMITED TIME DROP',
    titlePrefix: 'Air Jordan 1',
    titleAccent: 'High OG',
    accentColor: '#ef4444',
    subtitle:
      'The iconic silhouette reinvented for ultimate street style and all-day comfort. Limited stock available.',
    offerPercent: '35%',
    code: 'JORDAN35',
    watermark: 'AIR JORDAN',
    categoryTarget: 'sports',
    buttonColor: '#dc2626'
  },
  {
    id: 2,
    image: Banner2,
    tag: 'STREET CULTURE DROP',
    titlePrefix: 'Nike Dunk Low',
    titleAccent: 'Pastel Edit',
    accentColor: '#38bdf8',
    subtitle:
      'Dreamy pastel contrasts and timeless streetwear aesthetics crafted for everyday flex & skate parks.',
    offerPercent: '40%',
    code: 'PASTEL40',
    watermark: 'DUNK LOW',
    categoryTarget: 'sneakers',
    buttonColor: '#0284c7'
  },
  {
    id: 3,
    image: Banner3,
    tag: 'PERFORMANCE RUNNING',
    titlePrefix: 'Nike Air Max',
    titleAccent: 'Velocity Pro',
    accentColor: '#f97316',
    subtitle:
      'Engineered for intense outdoor terrain & marathon speed. Responsive Air-Sole cushioning meets rugged grip.',
    offerPercent: '30%',
    code: 'AIRMAX30',
    watermark: 'AIR MAX',
    categoryTarget: 'running',
    buttonColor: '#ea580c'
  }
];

export default function Banner({ onSelectCategory }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-scroll hero banners every 6 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlidesData.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlidesData.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlidesData.length) % heroSlidesData.length);
  };

  const handleShopNow = (categoryTarget) => {
    if (onSelectCategory) {
      onSelectCategory(categoryTarget || 'all');
    }
    const targetSection = document.getElementById('trending-section');
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExploreCollection = () => {
    const targetSection = document.getElementById('categories-section');
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      className="hero-banner-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="banner-slider-container">
        {heroSlidesData.map((slide, index) => {
          const isActive = index === currentSlide;

          return (
            <div
              key={slide.id}
              className={`banner-slide ${isActive ? 'active' : ''}`}
              style={{
                backgroundImage: `url(${slide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center right',
                backgroundRepeat: 'no-repeat'
              }}
            >
              {/* Dark subtle gradient overlay to ensure text is 100% sharp */}
              <div className="hero-gradient-overlay"></div>

              {/* Faint Background Watermark Text */}
              <div
                className="hero-watermark"
                style={{ color: `${slide.accentColor}18` }}
              >
                {slide.watermark}
              </div>

              <div className="banner-content-grid">
                {/* Left Text Content */}
                <div className="banner-text-col">
                  {/* Tag Badge */}
                  <div className="hero-pill-badge-wrap">
                    <span
                      className="hero-pill-badge"
                      style={{
                        borderColor: slide.accentColor,
                        boxShadow: `0 0 16px ${slide.accentColor}44`,
                        color: '#ffffff'
                      }}
                    >
                      {slide.tag}
                    </span>
                  </div>

                  {/* Main Title */}
                  <h1 className="hero-main-title">
                    {slide.titlePrefix}{' '}
                    <span style={{ color: slide.accentColor }}>{slide.titleAccent}</span>
                  </h1>

                  {/* Description */}
                  <p className="hero-desc">{slide.subtitle}</p>

                  {/* Offer: FLAT X% OFF & Use Code */}
                  <div className="hero-offer-row">
                    <div className="hero-flat-pill">
                      FLAT <span style={{ color: slide.accentColor }}>{slide.offerPercent}</span> OFF
                    </div>
                    <div className="hero-code-group">
                      <span className="code-label">Use Code:</span>
                      <span className="hero-code-box">{slide.code}</span>
                    </div>
                  </div>

                  {/* Dual Action Buttons: Shop Now & Explore Collection */}
                  <div className="hero-buttons-row">
                    <button
                      className="hero-btn-shop-now"
                      style={{
                        backgroundColor: slide.buttonColor,
                        boxShadow: `0 8px 24px ${slide.buttonColor}66`
                      }}
                      onClick={() => handleShopNow(slide.categoryTarget)}
                    >
                      Shop Now <ArrowRightIcon size={16} />
                    </button>

                    <button
                      className="hero-btn-explore-collection"
                      onClick={handleExploreCollection}
                    >
                      Explore Collection
                    </button>
                  </div>

                  {/* 3 Guarantee Perks */}
                  <div className="hero-guarantees-row">
                    <div className="hero-guarantee-item">
                      <div
                        className="hero-guarantee-icon"
                        style={{ color: slide.accentColor }}
                      >
                        <ShieldCheckIcon size={18} />
                      </div>
                      <div className="hero-guarantee-text">
                        <span>100% Authentic</span>
                        <span>Products</span>
                      </div>
                    </div>

                    <div className="hero-guarantee-item">
                      <div
                        className="hero-guarantee-icon"
                        style={{ color: slide.accentColor }}
                      >
                        <TruckIcon size={18} />
                      </div>
                      <div className="hero-guarantee-text">
                        <span>Free</span>
                        <span>Express Shipping</span>
                      </div>
                    </div>

                    <div className="hero-guarantee-item">
                      <div
                        className="hero-guarantee-icon"
                        style={{ color: slide.accentColor }}
                      >
                        <RotateCcwIcon size={18} />
                      </div>
                      <div className="hero-guarantee-text">
                        <span>30-Day</span>
                        <span>Easy Returns</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column Spacer: Lets the background image shoe stand out unhindered */}
                <div className="banner-visual-spacer"></div>
              </div>
            </div>
          );
        })}

        {/* Carousel Navigation Arrows on far left/right edges */}
        <button
          className="slider-arrow-edge prev-edge"
          onClick={prevSlide}
          aria-label="Previous Banner"
          title="Previous Banner"
        >
          <ChevronLeftIcon size={20} />
        </button>
        <button
          className="slider-arrow-edge next-edge"
          onClick={nextSlide}
          aria-label="Next Banner"
          title="Next Banner"
        >
          <ChevronRightIcon size={20} />
        </button>

        {/* Bottom Center Dots */}
        <div className="hero-slider-dots">
          {heroSlidesData.map((_, idx) => (
            <button
              key={idx}
              className={`hero-dot ${idx === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
