import React, { useState } from 'react';
import './CheckoutModal.css';
import { CheckIcon, ShieldCheckIcon } from './Icons';
import { apiUrl } from '../config/api';

export default function CheckoutModal({
  isOpen,
  onClose,
  items = [],
  currentUser,
  onOrderSuccess,
  onOpenOrders
}) {
  const [step, setStep] = useState('address'); // 'address' | 'payment' | 'success'

  // Address Form States
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [pincode, setPincode] = useState('');
  const [houseNo, setHouseNo] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [addressType, setAddressType] = useState('Home');

  // Payment States
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!isOpen) return null;

  // Calculate totals
  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );
  const totalAmount = subtotal;

  const formatINR = (amt) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt);

  // Address Submit -> Go to Payment
  const handleAddressSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Kripya apna Full Name darj karein.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setError('Kripya 10-digit valid mobile number dalein.');
      return;
    }
    const cleanPin = pincode.replace(/\D/g, '');
    if (!cleanPin || cleanPin.length !== 6) {
      setError('Kripya 6-digit valid pincode darj karein.');
      return;
    }
    if (!houseNo.trim() || !area.trim() || !city.trim() || !stateName.trim()) {
      setError('Kripya complete delivery address bharein.');
      return;
    }

    setStep('payment');
  };

  // Copy UPI ID
  const upiId = 'solevibe.pay@okaxis';
  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Demo auto-fill UTR
  const handleFillDemoUtr = () => {
    const random12 = '42' + Math.floor(1000000000 + Math.random() * 9000000000).toString().slice(0, 10);
    setUtrNumber(random12);
    setError('');
  };

  // Payment & UTR Submit -> Place Order
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanUtr = utrNumber.trim();
    if (!cleanUtr || cleanUtr.length < 8) {
      setError('Kripya valid 12-digit UPI UTR / Transaction Reference Number dalein.');
      return;
    }

    setLoading(true);

    const orderPayload = {
      items: items,
      totalAmount: totalAmount,
      address: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        pincode: pincode.trim(),
        houseNo: houseNo.trim(),
        area: area.trim(),
        city: city.trim(),
        state: stateName.trim(),
        type: addressType
      },
      payment: {
        mode: 'UPI',
        vpa: upiId,
        utrNumber: cleanUtr
      }
    };

    try {
      const response = await fetch(apiUrl('/api/orders'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        completeOrderSuccess(data.order);
      } else {
        // Fallback local save
        fallbackLocalOrder(orderPayload);
      }
    } catch (err) {
      console.warn('Backend unavailable, saving order locally:', err);
      fallbackLocalOrder(orderPayload);
    } finally {
      setLoading(false);
    }
  };

  const fallbackLocalOrder = (orderPayload) => {
    const localOrder = {
      id: 'SV-' + Math.floor(10000 + Math.random() * 90000),
      createdAt: new Date().toISOString(),
      status: 'Pending', // Pending verification
      ...orderPayload
    };
    completeOrderSuccess(localOrder);
  };

  const completeOrderSuccess = (order) => {
    setConfirmedOrder(order);
    setStep('success');

    // Save to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('solevibe_orders') || '[]');
      existing.unshift(order);
      localStorage.setItem('solevibe_orders', JSON.stringify(existing));
    } catch (e) {
      console.error(e);
    }

    if (onOrderSuccess) {
      onOrderSuccess(order);
    }
  };

  // QR Code URL (Standard UPI URI)
  const upiUri = `upi://pay?pa=${upiId}&pn=SoleVibe%20Store&am=${totalAmount}&cu=INR`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    upiUri
  )}`;

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        {step !== 'success' && (
          <button className="checkout-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        )}

        {/* Step Progress Tracker */}
        <div className="checkout-steps-tracker">
          <div className={`step-node ${step === 'address' ? 'active' : 'completed'}`}>
            <span className="step-num">1</span>
            <span className="step-lbl">Delivery Address</span>
          </div>
          <div className="step-connector"></div>
          <div
            className={`step-node ${
              step === 'payment' ? 'active' : step === 'success' ? 'completed' : ''
            }`}
          >
            <span className="step-num">2</span>
            <span className="step-lbl">UPI Payment</span>
          </div>
          <div className="step-connector"></div>
          <div className={`step-node ${step === 'success' ? 'active completed' : ''}`}>
            <span className="step-num">3</span>
            <span className="step-lbl">Confirmation</span>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="checkout-alert error">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 1: DELIVERY ADDRESS FORM                             */}
        {/* ========================================================= */}
        {step === 'address' && (
          <div className="checkout-step-content">
            {/* Order Items Preview Ribbon */}
            <div className="order-items-ribbon">
              <span className="ribbon-title">Ordering {items.length} Item(s):</span>
              <div className="ribbon-items-list">
                {items.map((it, idx) => (
                  <div key={idx} className="ribbon-item">
                    <img src={it.image} alt={it.name} />
                    <div className="ribbon-meta">
                      <strong>{it.name}</strong>
                      <span>
                        Size: UK {it.selectedSize} &bull; Qty: {it.quantity || 1} &bull;{' '}
                        {formatINR(it.price * (it.quantity || 1))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="ribbon-total-row">
                <span>Total Payable:</span>
                <strong>{formatINR(totalAmount)}</strong>
              </div>
            </div>

            <form onSubmit={handleAddressSubmit} className="checkout-form">
              <h3 className="section-form-title">Enter Shipping Address:</h3>

              <div className="form-row-2">
                <div className="chk-field">
                  <label htmlFor="chkFullName">Full Name *</label>
                  <input
                    id="chkFullName"
                    type="text"
                    placeholder="e.g. Jahid Khan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="chk-field">
                  <label htmlFor="chkPhone">Mobile Number (for delivery OTP) *</label>
                  <input
                    id="chkPhone"
                    type="tel"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    required
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="chk-field">
                  <label htmlFor="chkPincode">Pincode *</label>
                  <input
                    id="chkPincode"
                    type="text"
                    maxLength={6}
                    placeholder="6-digit PIN"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    required
                  />
                </div>

                <div className="chk-field">
                  <label htmlFor="chkCity">City *</label>
                  <input
                    id="chkCity"
                    type="text"
                    placeholder="e.g. New Delhi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>

                <div className="chk-field">
                  <label htmlFor="chkState">State *</label>
                  <input
                    id="chkState"
                    type="text"
                    placeholder="e.g. Delhi"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="chk-field">
                <label htmlFor="chkHouse">Flat, House No., Building, Apartment *</label>
                <input
                  id="chkHouse"
                  type="text"
                  placeholder="e.g. Flat 402, Block C, Royal Palm Apts"
                  value={houseNo}
                  onChange={(e) => setHouseNo(e.target.value)}
                  required
                />
              </div>

              <div className="chk-field">
                <label htmlFor="chkArea">Area, Colony, Street, Landmark *</label>
                <input
                  id="chkArea"
                  type="text"
                  placeholder="e.g. Near City Center Mall, MG Road"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  required
                />
              </div>

              {/* Address Type */}
              <div className="chk-field">
                <label>Address Type:</label>
                <div className="address-type-pills">
                  {['Home', 'Work', 'Other'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`type-pill ${addressType === t ? 'active' : ''}`}
                      onClick={() => setAddressType(t)}
                    >
                      {t === 'Home' ? '🏠 Home' : t === 'Work' ? '🏢 Work / Office' : '📍 Other'}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-proceed-pay">
                Proceed to UPI Payment &bull; {formatINR(totalAmount)} →
              </button>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 2: UPI PAYMENT & QR CODE & UTR SUBMISSION            */}
        {/* ========================================================= */}
        {step === 'payment' && (
          <div className="checkout-step-content payment-step">
            <div className="payment-top-bar">
              <button
                type="button"
                className="btn-back-addr"
                onClick={() => setStep('address')}
              >
                ← Back to Address
              </button>
              <div className="pay-amount-pill">
                <span>Amount:</span> <strong>{formatINR(totalAmount)}</strong>
              </div>
            </div>

            <div className="payment-instruction-box">
              <span className="inst-badge">🔐 Secure UPI Payment Gateway</span>
              <h3>Scan QR Code to Pay via Any UPI App</h3>
              <p>Google Pay, PhonePe, Paytm, BHIM, CRED or any banking app</p>
            </div>

            {/* QR Code Container */}
            <div className="qr-code-wrapper">
              <div className="qr-box">
                <img
                  src={qrCodeUrl}
                  alt="SoleVibe UPI QR Code"
                  className="upi-qr-image"
                  onError={(e) => {
                    // Fallback visually if external QR server is unreachable in sandbox
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="qr-fallback-box" style={{ display: 'none' }}>
                  <div className="qr-mock-pattern"></div>
                  <span>SCAN UPI QR</span>
                </div>
                <div className="qr-brand-overlay">
                  <span>SOLEVIBE</span>
                </div>
              </div>

              {/* Scan Info */}
              <div className="qr-side-info">
                <div className="upi-id-copy-card">
                  <span className="vpa-lbl">Or Pay to Official UPI ID:</span>
                  <div className="vpa-row">
                    <code>{upiId}</code>
                    <button
                      type="button"
                      className="btn-copy-upi"
                      onClick={handleCopyUpi}
                    >
                      {copiedUpi ? 'Copied! ✓' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="supported-apps-icons">
                  <span className="app-badge">GPay</span>
                  <span className="app-badge">PhonePe</span>
                  <span className="app-badge">Paytm</span>
                  <span className="app-badge">BHIM</span>
                  <span className="app-badge">CRED</span>
                </div>

                <div className="payment-guide-steps">
                  <div className="guide-step">
                    <span className="guide-num">1</span>
                    <span>Scan QR code with any UPI app & complete payment.</span>
                  </div>
                  <div className="guide-step">
                    <span className="guide-num">2</span>
                    <span>Copy the 12-digit UTR / UPI Ref ID from payment success screen.</span>
                  </div>
                  <div className="guide-step">
                    <span className="guide-num">3</span>
                    <span>Enter UTR below and click Submit to place order.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* UTR Submission Form */}
            <form onSubmit={handlePaymentSubmit} className="utr-form-card">
              <div className="chk-field">
                <div className="utr-label-split">
                  <label htmlFor="chkUtr">
                    12-Digit UPI Transaction ID / UTR Number *
                  </label>
                  <button
                    type="button"
                    className="auto-fill-utr-btn"
                    onClick={handleFillDemoUtr}
                  >
                    ⚡ Auto-fill Demo UTR
                  </button>
                </div>
                <input
                  id="chkUtr"
                  type="text"
                  maxLength={16}
                  placeholder="e.g. 425109876543 (from payment receipt)"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                  required
                />
                <span className="utr-hint">
                  Payment submit karte hi order <strong>Pending verification</strong> status me save ho jayega.
                </span>
              </div>

              <button
                type="submit"
                className="btn-submit-order"
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-loader">
                    <span className="spinner-dot"></span> Verifying & Placing Order...
                  </span>
                ) : (
                  'Submit UTR & Place Order ⚡'
                )}
              </button>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 3: ORDER SUCCESS & STATUS PENDING                    */}
        {/* ========================================================= */}
        {step === 'success' && confirmedOrder && (
          <div className="checkout-step-content success-step">
            <div className="success-icon-badge">
              <CheckIcon size={40} />
            </div>

            <h2 className="success-title">Order Placed Successfully! 🎉</h2>
            <p className="success-sub">
              Aapka order receive ho gaya hai aur verification ke liye queue me hai.
            </p>

            {/* Order Status Card */}
            <div className="confirmed-order-box">
              <div className="confirmed-header-row">
                <div>
                  <span className="conf-lbl">Order ID:</span>
                  <strong className="conf-id">#{confirmedOrder.id}</strong>
                </div>
                <div className="conf-status-pill pending">
                  <span>⏳ Status: Pending</span>
                </div>
              </div>

              <hr className="conf-divider" />

              <div className="conf-details-grid">
                <div className="conf-col">
                  <span className="conf-meta-lbl">Total Amount:</span>
                  <strong>{formatINR(confirmedOrder.totalAmount)}</strong>
                </div>
                <div className="conf-col">
                  <span className="conf-meta-lbl">Payment Mode:</span>
                  <strong>UPI (UTR: {confirmedOrder.payment?.utrNumber})</strong>
                </div>
                <div className="conf-col full">
                  <span className="conf-meta-lbl">Delivery To:</span>
                  <strong>
                    {confirmedOrder.address?.fullName} (+91 {confirmedOrder.address?.phone})
                  </strong>
                  <span>
                    {confirmedOrder.address?.houseNo}, {confirmedOrder.address?.area},{' '}
                    {confirmedOrder.address?.city} - {confirmedOrder.address?.pincode}
                  </span>
                </div>
              </div>

              {/* Items summary */}
              <div className="conf-items-summary">
                <span className="conf-meta-lbl">Items ({confirmedOrder.items?.length}):</span>
                {confirmedOrder.items?.map((it, i) => (
                  <div key={i} className="conf-item-row">
                    <span>
                      {it.name} (UK {it.selectedSize}) &times; {it.quantity || 1}
                    </span>
                    <strong>{formatINR(it.price * (it.quantity || 1))}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="success-actions-row">
              <button
                className="btn-view-my-orders"
                onClick={() => {
                  if (onOpenOrders) onOpenOrders();
                  if (onClose) onClose();
                }}
              >
                Go to My Orders Page 📦
              </button>
              <button className="btn-continue-store" onClick={onClose}>
                Continue Shopping 👟
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
