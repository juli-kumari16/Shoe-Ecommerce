import React from 'react';
import './PerksBar.css';
import { TruckIcon, RotateCcwIcon, ShieldCheckIcon, HeadphonesIcon } from './Icons';

export default function PerksBar() {
  const perks = [
    {
      icon: <TruckIcon size={28} />,
      title: 'Free Express Delivery',
      subtitle: 'On all orders above ₹1,499 with live tracking'
    },
    {
      icon: <RotateCcwIcon size={28} />,
      title: '30-Day Easy Returns',
      subtitle: 'Instant doorstep pickup & exchange support'
    },
    {
      icon: <ShieldCheckIcon size={28} />,
      title: '100% Authentic Products',
      subtitle: 'Direct from authorized brand distributors'
    },
    {
      icon: <HeadphonesIcon size={28} />,
      title: '24/7 Customer Support',
      subtitle: 'Dedicated sneaker experts ready to assist'
    }
  ];

  return (
    <section className="perks-section">
      <div className="perks-container">
        {perks.map((perk, index) => (
          <div key={index} className="perk-card">
            <div className="perk-icon-wrap">{perk.icon}</div>
            <div className="perk-text">
              <h4 className="perk-title">{perk.title}</h4>
              <p className="perk-subtitle">{perk.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
