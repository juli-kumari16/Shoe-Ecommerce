import React from 'react';
import './Categories.css';
import { categoriesData } from '../data/shoesData';
import {
  ArrowRightIcon,
  TruckIcon,
  RotateCcwIcon,
  ShieldCheckIcon
} from './Icons';

export default function Categories({
  selectedCategory,
  onSelectCategory,
  categories = categoriesData
}) {
  const handleCategoryClick = (categoryId) => {
    onSelectCategory(categoryId);
    const target = document.getElementById('trending-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Category Icon Renderer
  const renderCategoryIcon = (iconType) => {
    switch (iconType) {
      case 'runner':
        return <span className="cat-symbol">🏃</span>;
      case 'sneaker':
        return <span className="cat-symbol">👟</span>;
      case 'basketball':
        return <span className="cat-symbol">🏀</span>;
      case 'dumbbell':
        return <span className="cat-symbol">🏋️</span>;
      case 'casual':
        return <span className="cat-symbol">👞</span>;
      case 'slide':
        return <span className="cat-symbol">🩴</span>;
      case 'briefcase':
        return <span className="cat-symbol">💼</span>;
      case 'boot':
        return <span className="cat-symbol">🥾</span>;
      default:
        return <span className="cat-symbol">👟</span>;
    }
  };

  return (
    <section className="categories-section" id="categories-section">
      <div className="section-container">
        {/* Section Header with Left Title and Right Perks */}
        <div className="cat-header-split">
          {/* Left Title & Description */}
          <div className="cat-title-block">
            <div className="explore-tag-row">
              <span className="explore-tag">EXPLORE COLLECTIONS</span>
              <span className="explore-line"></span>
            </div>
            <h2 className="cat-main-heading">
              Shop Footwear By <span className="text-red">Category</span>
            </h2>
            <p className="cat-sub-desc">
              Discover the perfect footwear for every style, activity, and occasion.
            </p>
          </div>

          {/* Right 4 Inline Stat Perks */}
          <div className="cat-perks-inline">
            <div className="cat-stat-item">
              <span className="stat-red-icon">👟</span>
              <div className="stat-meta">
                <strong>Wide Range</strong>
                <span>Top Collections</span>
              </div>
            </div>

            <div className="cat-stat-item">
              <span className="stat-red-icon">🏅</span>
              <div className="stat-meta">
                <strong>Top Brands</strong>
                <span>100% Authentic</span>
              </div>
            </div>

            <div className="cat-stat-item">
              <span className="stat-red-icon">
                <TruckIcon size={20} />
              </span>
              <div className="stat-meta">
                <strong>Fast Shipping</strong>
                <span>Across India</span>
              </div>
            </div>

            <div className="cat-stat-item">
              <span className="stat-red-icon">
                <RotateCcwIcon size={20} />
              </span>
              <div className="stat-meta">
                <strong>Easy Returns</strong>
                <span>30 Days</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Cards (Managed via Admin & Backend) */}
        <div className="categories-grid-compact">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <div
                key={cat.id}
                className={`compact-cat-card ${isSelected ? 'active-cat' : ''}`}
                onClick={() => handleCategoryClick(cat.id)}
              >
                {/* Top Media Container */}
                <div className="compact-image-box">
                  <img src={cat.image} alt={cat.name} className="cat-card-img" loading="lazy" />

                  {/* Badge on Top-Left with emoji/symbol */}
                  <div
                    className="compact-badge-pill"
                    style={{ backgroundColor: cat.badgeBg || '#dc2626' }}
                  >
                    <span className="badge-ico">{cat.badgeIcon}</span>
                    <span className="badge-txt">{cat.badge}</span>
                  </div>
                </div>

                {/* White Bottom Footer Bar */}
                <div className="compact-bottom-bar">
                  {/* Left Circle Icon */}
                  <div className="bottom-icon-circle">
                    {renderCategoryIcon(cat.iconType)}
                  </div>

                  {/* Middle Text Details */}
                  <div className="bottom-meta">
                    <h3 className="bottom-cat-title">{cat.name}</h3>
                    <p className="bottom-cat-tagline">{cat.tagline}</p>
                    <span className="bottom-cat-count">{cat.itemCount}</span>
                  </div>

                  {/* Right Arrow Button */}
                  <button
                    type="button"
                    className="bottom-arrow-btn"
                    aria-label={`Open ${cat.name}`}
                  >
                    <ArrowRightIcon size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
