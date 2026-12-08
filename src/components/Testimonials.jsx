import React from 'react';
import './Testimonials.css';
import { StarIcon, CheckIcon } from './Icons';

export default function Testimonials() {
  const reviews = [
    {
      id: 1,
      name: 'Aarav Sharma',
      location: 'Mumbai, Maharashtra',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      shoeBought: 'Nike Air Jordan 1 Retro High',
      rating: 5,
      review:
        'Delivery sirf 2 din me ho gayi! Shoe 100% authentic hai, stitching aur leather quality top-notch hai. Size UK 9 bilkul perfect fit aaya. SOLEVIBE is my new go-to sneaker store!',
      date: 'Verified Buyer • 2 days ago'
    },
    {
      id: 2,
      name: 'Priya Mukherjee',
      location: 'Bengaluru, Karnataka',
      photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      shoeBought: 'Adidas Ultraboost Dynamic Pro',
      rating: 5,
      review:
        'Marathon training ke liye Ultraboost mangwaya tha. Cushioning kamaal ki hai aur pair bilkul thakne nahi dete. Plus coupon code SOLE20 se flat 20% discount bhi mila!',
      date: 'Verified Buyer • 4 days ago'
    },
    {
      id: 3,
      name: 'Rohan Verma',
      location: 'Delhi NCR',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      shoeBought: 'Nike Air Max 270 React',
      rating: 5,
      review:
        'Packaging bohot solid aayi thi with double box protection. Air cushioning is unreal for daily walking. Customer support ne sizing me bhi guide kiya. Full paisa vasool!',
      date: 'Verified Buyer • 1 week ago'
    },
    {
      id: 4,
      name: 'Neha Kapoor',
      location: 'Pune, Maharashtra',
      photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
      shoeBought: 'Vans Old Skool Classic Black',
      rating: 5,
      review:
        'Size change karwana tha, inhone agle hi din doorstep exchange arrange karwa diya bina kisi jhanjhat ke. Truly 5-star customer service!',
      date: 'Verified Buyer • 2 weeks ago'
    }
  ];

  return (
    <section className="testimonials-section" id="customer-reviews">
      <div className="testimonials-container">
        {/* Section Header */}
        <div className="testimonials-header">
          <span className="badge-testimonials">💬 CUSTOMER LOVE</span>
          <h2 className="testimonials-title">What Sneakerheads Say About Us</h2>
          <p className="testimonials-sub">
            Over 25,000+ happy customers across India trust SOLEVIBE for verified original kicks.
          </p>
        </div>

        {/* Reviews Cards Grid */}
        <div className="reviews-grid">
          {reviews.map((rev) => (
            <div key={rev.id} className="review-card">
              {/* Review Header: Stars & Quote */}
              <div className="review-card-top">
                <div className="review-stars">
                  {[...Array(rev.rating)].map((_, i) => (
                    <StarIcon key={i} size={17} />
                  ))}
                </div>
                <span className="quote-mark">“</span>
              </div>

              {/* Review Body */}
              <p className="review-description">{rev.review}</p>

              {/* Tagged Shoe Purchased */}
              <div className="purchased-shoe-tag">
                <span className="shoe-icon">👟</span>
                <span>{rev.shoeBought}</span>
              </div>

              {/* Reviewer Profile */}
              <div className="reviewer-profile">
                <img src={rev.photo} alt={rev.name} className="reviewer-img" />
                <div className="reviewer-meta">
                  <div className="reviewer-name-row">
                    <h4 className="reviewer-name">{rev.name}</h4>
                    <span className="verified-badge" title="Verified Customer">
                      <CheckIcon size={12} />
                    </span>
                  </div>
                  <span className="reviewer-location">{rev.location}</span>
                  <span className="reviewer-date">{rev.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
