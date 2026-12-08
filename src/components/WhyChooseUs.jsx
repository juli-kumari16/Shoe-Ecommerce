import React from 'react';
import './WhyChooseUs.css';
import {
  TruckIcon,
  RotateCcwIcon,
  LockCheckIcon,
  HeadphonesIcon,
  ShieldCheckIcon
} from './Icons';

export default function WhyChooseUs() {
  const services = [
    {
      id: 1,
      icon: <TruckIcon size={30} />,
      title: 'Free Shipping',
      description: 'Free express doorstep shipping across India on all orders above ₹1,499 with real-time SMS tracking.',
      badge: 'Fast Dispatch'
    },
    {
      id: 2,
      icon: <RotateCcwIcon size={30} />,
      title: 'Easy Returns',
      description: 'Hassle-free 30-day return policy and instant size exchange with doorstep pickup service.',
      badge: 'No Questions Asked'
    },
    {
      id: 3,
      icon: <LockCheckIcon size={30} />,
      title: 'Secure Payments',
      description: '256-bit bank-grade encrypted checkout supporting UPI, Cards, NetBanking, and Cash on Delivery.',
      badge: '100% Safe'
    },
    {
      id: 4,
      icon: <HeadphonesIcon size={30} />,
      title: '24/7 Customer Support',
      description: 'Dedicated team of sneakerheads ready to help with sizing, order queries, and styling recommendations.',
      badge: 'Toll-Free Hotline'
    },
    {
      id: 5,
      icon: <ShieldCheckIcon size={30} />,
      title: '100% Authentic Products',
      description: 'Direct authorization from brand headquarters. Every pair inspected and certified authentic.',
      badge: 'Certified Original'
    }
  ];

  return (
    <section className="why-choose-us-section" id="why-choose-us">
      <div className="why-container">
        {/* Section Header */}
        <div className="why-header">
          <span className="badge-services">🛡️ OUR PROMISE TO YOU</span>
          <h2 className="why-title">Why Choose SOLEVIBE?</h2>
          <p className="why-sub">
            We deliver the ultimate sneaker shopping experience backed by gold-standard customer guarantees.
          </p>
        </div>

        {/* 5 Services Grid */}
        <div className="services-grid">
          {services.map((service) => (
            <div key={service.id} className="service-card">
              <div className="service-icon-box">{service.icon}</div>
              <span className="service-badge">{service.badge}</span>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
