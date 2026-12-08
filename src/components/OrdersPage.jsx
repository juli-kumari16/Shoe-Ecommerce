import React, { useState, useEffect } from 'react';
import './OrdersPage.css';
import { socket } from '../services/socket';
import { apiUrl } from '../config/api';
import {
  ChevronLeftIcon,
  ShoppingBagIcon,
  CheckIcon,
  TruckIcon,
  RefreshCwIcon,
  CopyIcon,
  SearchIcon
} from './Icons';

export default function OrdersPage({ onBackToStore, onSelectProduct, currentUser }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'Pending' | 'Accepted' | 'Delivered'
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedUtr, setCopiedUtr] = useState('');
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveToast, setLiveToast] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(socket.connected);

  const showLiveAlert = (msg) => {
    setLiveToast(msg);
    setTimeout(() => setLiveToast(''), 4500);
  };

  // Fetch orders from backend and sync with localStorage
  const fetchOrders = async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);
    try {
      const res = await fetch(apiUrl('/api/orders'));
      const data = await res.json();

      let localSaved = [];
      try {
        localSaved = JSON.parse(localStorage.getItem('solevibe_orders') || '[]');
      } catch {
        localSaved = [];
      }

      let allOrders = [];

      if (res.ok && data.success && Array.isArray(data.orders)) {
        // Backend is the true source of truth
        allOrders = data.orders;
        localStorage.setItem('solevibe_orders', JSON.stringify(data.orders));
      } else {
        allOrders = localSaved;
      }

      // If user is logged in, prioritize user's orders, or show all if demo
      if (currentUser?.phone) {
        const cleanUserPhone = currentUser.phone.replace(/\D/g, '');
        const userOrders = allOrders.filter((o) => {
          const orderPhone = (o.address?.phone || '').replace(/\D/g, '');
          return orderPhone === cleanUserPhone || orderPhone.includes(cleanUserPhone);
        });

        // If user has orders, show them; otherwise show all placed orders so they see activity
        if (userOrders.length > 0) {
          setOrders(userOrders);
        } else {
          setOrders(allOrders);
        }
      } else {
        setOrders(allOrders);
      }

      setLastRefreshed(new Date());
    } catch (err) {
      console.warn('Backend unavailable, using local orders:', err);
      try {
        const local = JSON.parse(localStorage.getItem('solevibe_orders') || '[]');
        setOrders(local);
      } catch {
        setOrders([]);
      }
    } finally {
      setLoading(false);
      if (showSpinner) {
        setTimeout(() => setIsRefreshing(false), 500);
      }
    }
  };

  useEffect(() => {
    fetchOrders();

    const handleConnect = () => setIsSocketConnected(true);
    const handleDisconnect = () => setIsSocketConnected(false);

    const handleOrderUpdated = (updatedOrder) => {
      console.log('⚡ [User Orders] Real-time order:updated received:', updatedOrder);
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === updatedOrder.id);
        let updatedList;
        if (exists) {
          updatedList = prev.map((o) => (o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o));
        } else {
          // If currentUser is set, check if order belongs to user
          if (currentUser?.phone) {
            const cleanUserPhone = currentUser.phone.replace(/\D/g, '');
            const orderPhone = (updatedOrder.address?.phone || '').replace(/\D/g, '');
            if (orderPhone !== cleanUserPhone && !orderPhone.includes(cleanUserPhone)) {
              return prev;
            }
          }
          updatedList = [updatedOrder, ...prev];
        }
        try {
          localStorage.setItem('solevibe_orders', JSON.stringify(updatedList));
        } catch {
          // Ignore local storage errors
        }
        return updatedList;
      });
      setLastRefreshed(new Date());

      const statusEmoji =
        updatedOrder.status === 'Accepted'
          ? '✅'
          : updatedOrder.status === 'Delivered'
          ? '🚚'
          : updatedOrder.status === 'Cancelled'
          ? '❌'
          : '⚡';
      showLiveAlert(`${statusEmoji} Order #${updatedOrder.id} status updated to: "${updatedOrder.status}"!`);
    };

    const handleOrderCreated = (newOrder) => {
      console.log('⚡ [User Orders] Real-time order:created received:', newOrder);
      if (currentUser?.phone) {
        const cleanUserPhone = currentUser.phone.replace(/\D/g, '');
        const orderPhone = (newOrder.address?.phone || '').replace(/\D/g, '');
        if (orderPhone !== cleanUserPhone && !orderPhone.includes(cleanUserPhone)) {
          return;
        }
      }
      setOrders((prev) => {
        if (prev.some((o) => o.id === newOrder.id)) return prev;
        const updated = [newOrder, ...prev];
        try {
          localStorage.setItem('solevibe_orders', JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
      setLastRefreshed(new Date());
      showLiveAlert(`🎉 Order #${newOrder.id} placed & tracking live!`);
    };

    if (socket.connected) {
      setIsSocketConnected(true);
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:created', handleOrderCreated);

    // Light fallback sync every 30 seconds
    const interval = setInterval(() => {
      fetchOrders(false);
    }, 30000);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:created', handleOrderCreated);
      clearInterval(interval);
    };
  }, [currentUser]);

  // Copy UTR helper
  const handleCopyUtr = (utr) => {
    if (!utr) return;
    navigator.clipboard.writeText(utr);
    setCopiedUtr(utr);
    setTimeout(() => setCopiedUtr(''), 2500);
  };

  const formatINR = (amt) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt);

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Today';
    }
  };

  // Counts for tabs
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const acceptedCount = orders.filter((o) => o.status === 'Accepted' || o.status === 'Processing').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;

  // Filtered orders
  const displayedOrders = orders.filter((order) => {
    // Status filter
    if (filterStatus === 'Pending' && order.status !== 'Pending') return false;
    if (
      filterStatus === 'Accepted' &&
      order.status !== 'Accepted' &&
      order.status !== 'Processing'
    )
      return false;
    if (filterStatus === 'Delivered' && order.status !== 'Delivered') return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchId = order.id?.toLowerCase().includes(q);
      const matchUtr = order.payment?.utrNumber?.toLowerCase().includes(q);
      const matchShoe = order.items?.some((it) => it.name?.toLowerCase().includes(q));
      const matchCity = order.address?.city?.toLowerCase().includes(q);
      return matchId || matchUtr || matchShoe || matchCity;
    }

    return true;
  });

  return (
    <div className="orders-page-root">
      {/* Live Real-Time Socket Toast */}
      {liveToast && (
        <div className="orders-live-toast">
          <span>{liveToast}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="orders-top-header">
        <div className="orders-container header-split">
          <div className="orders-title-col">
            <button className="orders-back-btn" onClick={onBackToStore}>
              <ChevronLeftIcon size={18} />
              <span>Back to Store Collection</span>
            </button>
            <h1 className="orders-main-title">
              My <span className="title-red">Orders</span>
            </h1>
            <p className="orders-sub-text">
              Real-time sneaker order tracking, UPI payment verification & doorstep delivery updates.
            </p>
          </div>

          <div className="orders-header-actions">
            {isSocketConnected && (
              <div className="orders-live-badge" title="Live WebSockets connected for instant order updates">
                <span className="pulse-dot"></span>
                <span>Live Sync</span>
              </div>
            )}
            <button
              type="button"
              className={`btn-refresh-orders ${isRefreshing ? 'spinning' : ''}`}
              onClick={() => fetchOrders(true)}
              title="Refresh order status from server"
            >
              <RefreshCwIcon size={16} />
              <span>{isRefreshing ? 'Checking...' : 'Refresh Status'}</span>
            </button>

            <div className="orders-count-badge">
              <span className="count-num">{orders.length}</span>
              <span className="count-lbl">Total Orders</span>
            </div>
          </div>
        </div>
      </div>

      <div className="orders-container orders-main-body">
        {/* Dynamic Controls Bar: Filter Tabs & Live Search */}
        <div className="orders-controls-bar">
          <div className="orders-status-filters">
            <button
              className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              All Orders ({orders.length})
            </button>
            <button
              className={`filter-btn ${filterStatus === 'Pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Pending')}
            >
              ⏳ Pending Verification ({pendingCount})
            </button>
            <button
              className={`filter-btn ${filterStatus === 'Accepted' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Accepted')}
            >
              ✓ Accepted & Packed ({acceptedCount})
            </button>
            <button
              className={`filter-btn ${filterStatus === 'Delivered' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Delivered')}
            >
              🚚 Delivered ({deliveredCount})
            </button>
          </div>

          <div className="orders-search-box">
            <SearchIcon size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by Order ID, Shoe Name, or UTR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-search" onClick={() => setSearchQuery('')}>
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Live sync note */}
        <div className="live-sync-indicator">
          <span className="live-dot pulse"></span>
          <span>
            Connected to Live Fulfillment Server • Last synced at{' '}
            {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="orders-loading-state">
            <div className="spinner-ring"></div>
            <p>Loading your orders and verifying status...</p>
          </div>
        ) : displayedOrders.length === 0 ? (
          /* Empty Orders View */
          <div className="empty-orders-card">
            <div className="empty-icon-box">👟</div>
            <h2>Koi order match nahi hua!</h2>
            <p>
              {searchQuery || filterStatus !== 'all'
                ? 'Aapke selected filter ya search query ke liye koi order nahi mila.'
                : 'Aapne abhi tak koi shoe order nahi kiya hai. Apni pasandida kicks abhi order karein!'}
            </p>
            {searchQuery || filterStatus !== 'all' ? (
              <button
                className="btn-explore-drops"
                onClick={() => {
                  setFilterStatus('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters 🔄
              </button>
            ) : (
              <button className="btn-explore-drops" onClick={onBackToStore}>
                Explore Trending Drops ⚡
              </button>
            )}
          </div>
        ) : (
          /* Orders List */
          <div className="orders-cards-list">
            {displayedOrders.map((order) => {
              const status = order.status || 'Pending';
              const isPending = status === 'Pending';
              const isAccepted = status === 'Accepted' || status === 'Processing';
              const isDelivered = status === 'Delivered';
              const isCancelled = status === 'Cancelled' || status === 'Rejected';

              return (
                <div key={order.id} className={`order-item-card order-status-${status.toLowerCase()}`}>
                  {/* Card Top Header */}
                  <div className="card-top-header">
                    <div className="order-id-block">
                      <span className="id-label">ORDER ID</span>
                      <strong className="id-number">#{order.id}</strong>
                      <span className="order-date-text">Placed on {formatDate(order.createdAt)}</span>
                    </div>

                    <div className="order-status-group">
                      {isPending && (
                        <span className="status-pill status-pending-pill">
                          <span className="pill-dot pulse"></span>
                          ⏳ Status: Pending Verification
                        </span>
                      )}
                      {isAccepted && (
                        <span className="status-pill status-accepted-pill">
                          <CheckIcon size={14} />
                          ✓ Status: Accepted & Processing
                        </span>
                      )}
                      {isDelivered && (
                        <span className="status-pill status-delivered-pill">
                          <CheckIcon size={14} />
                          🎉 Status: Delivered
                        </span>
                      )}
                      {isCancelled && (
                        <span className="status-pill status-cancelled-pill">
                          ✕ Status: Cancelled
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Status Alert Message */}
                  <div className={`order-status-banner banner-${status.toLowerCase()}`}>
                    {isPending && (
                      <p>
                        <strong>Payment Under Verification:</strong> SoleVibe Accounts team is verifying your submitted UPI UTR{' '}
                        <code>{order.payment?.utrNumber}</code> with bank records. Order will be accepted shortly.
                      </p>
                    )}
                    {isAccepted && (
                      <p>
                        <strong>UTR Verified Successfully!</strong> Your order has been confirmed by Admin and packed for shipment. Courier tracking number will be assigned soon.
                      </p>
                    )}
                    {isDelivered && (
                      <p>
                        <strong>Order Delivered!</strong> Shoes handed over to {order.address?.fullName} at {order.address?.city}. Thank you for shopping with SoleVibe!
                      </p>
                    )}
                    {isCancelled && (
                      <p>
                        <strong>Order Cancelled:</strong> UTR reference could not be verified with the bank. If payment was deducted, please contact 1800-266-SOLE.
                      </p>
                    )}
                  </div>

                  {/* Order Items List */}
                  <div className="order-products-container">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="order-product-row">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="order-prod-img"
                        />

                        <div className="order-prod-info">
                          <span className="prod-brand">{item.brand || 'SOLEVIBE'}</span>
                          <h4 className="prod-title">{item.name}</h4>
                          <div className="prod-meta-tags">
                            <span className="meta-tag">Size: UK {item.selectedSize || 8}</span>
                            <span className="meta-tag">Qty: {item.quantity || 1}</span>
                            <span className="meta-tag price-tag">
                              {formatINR((item.price || 0) * (item.quantity || 1))}
                            </span>
                          </div>
                        </div>

                        <div className="order-prod-actions">
                          <button
                            className="btn-view-shoe"
                            onClick={() => {
                              if (onSelectProduct) onSelectProduct(item);
                            }}
                          >
                            View Shoe 👟
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Fully Dynamic 4-Step Visual Progress Tracker */}
                  <div className="order-timeline-tracker">
                    {/* Step 1: Placed */}
                    <div className="tracker-step done">
                      <div className="tracker-dot">✓</div>
                      <span className="step-label">Order Placed</span>
                      <span className="step-time">{formatDate(order.createdAt)}</span>
                    </div>

                    <div className={`tracker-line ${isAccepted || isDelivered ? 'line-done' : 'line-pending'}`}></div>

                    {/* Step 2: Verification */}
                    <div className={`tracker-step ${isPending ? 'current-active pulse-glow' : isAccepted || isDelivered ? 'done' : 'future'}`}>
                      <div className="tracker-dot">{isAccepted || isDelivered ? '✓' : '⏳'}</div>
                      <span className="step-label">
                        {isAccepted || isDelivered ? 'Payment Verified' : 'UTR Verification'}
                      </span>
                      <span className="step-time">
                        {order.acceptedAt ? formatDate(order.acceptedAt) : isPending ? 'In Progress' : 'Pending'}
                      </span>
                    </div>

                    <div className={`tracker-line ${isDelivered ? 'line-done' : isAccepted ? 'line-active' : 'line-future'}`}></div>

                    {/* Step 3: Packed & Dispatched */}
                    <div className={`tracker-step ${isAccepted ? 'current-active pulse-glow' : isDelivered ? 'done' : 'future'}`}>
                      <div className="tracker-dot">{isDelivered ? '✓' : '🚚'}</div>
                      <span className="step-label">Dispatched</span>
                      <span className="step-time">
                        {isAccepted ? 'Ready to Dispatch' : isDelivered ? 'Dispatched' : 'Pending'}
                      </span>
                    </div>

                    <div className={`tracker-line ${isDelivered ? 'line-done' : 'line-future'}`}></div>

                    {/* Step 4: Delivered */}
                    <div className={`tracker-step ${isDelivered ? 'done delivered-success' : 'future'}`}>
                      <div className="tracker-dot">{isDelivered ? '✓' : '📦'}</div>
                      <span className="step-label">Delivered</span>
                      <span className="step-time">
                        {order.deliveredAt ? formatDate(order.deliveredAt) : 'Estimated 2-3 Days'}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Footer Details: Payment, Address, Total */}
                  <div className="order-bottom-footer">
                    {/* Delivery Address */}
                    <div className="footer-col address-col">
                      <span className="col-lbl">SHIPPING ADDRESS</span>
                      <strong>
                        {order.address?.fullName} (+91 {order.address?.phone})
                      </strong>
                      <p>
                        {order.address?.houseNo}, {order.address?.area},{' '}
                        {order.address?.city} - {order.address?.pincode} ({order.address?.state})
                      </p>
                      <span className="addr-tag">🏠 {order.address?.type || 'Home'}</span>
                    </div>

                    {/* Payment Mode & UTR */}
                    <div className="footer-col payment-col">
                      <span className="col-lbl">PAYMENT DETAILS</span>
                      <strong>Mode: UPI ({order.payment?.vpa || 'solevibe.pay@okaxis'})</strong>
                      <div className="utr-badge-row">
                        <span>12-Digit UTR:</span>
                        <code>{order.payment?.utrNumber}</code>
                        <button
                          type="button"
                          className="copy-utr-btn"
                          onClick={() => handleCopyUtr(order.payment?.utrNumber)}
                          title="Copy UTR number"
                        >
                          <CopyIcon size={13} />
                          <span>{copiedUtr === order.payment?.utrNumber ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                      <span className="verify-note">
                        {isPending
                          ? '⚠️ Verification in progress by SoleVibe accounts team.'
                          : '✓ UTR verified against official bank statement.'}
                      </span>
                    </div>

                    {/* Total Amount */}
                    <div className="footer-col total-col">
                      <span className="col-lbl">TOTAL AMOUNT PAID</span>
                      <strong className="total-num-highlight">
                        {formatINR(order.totalAmount)}
                      </strong>
                      <span className="tax-inclusive-tag">All taxes & free delivery included</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Need Help Helpline Card */}
        <div className="orders-support-footer">
          <div className="support-icon-wrap">🎧</div>
          <div className="support-info-text">
            <h4>Order ya Payment Verification me koi samasya hai?</h4>
            <p>Aap hamare dedicated customer care se kabhi bhi sampark kar sakte hain:</p>
          </div>
          <div className="support-action-wrap">
            <span className="support-hotline-pill">📞 1800-266-SOLE (Toll-Free)</span>
            <span className="support-time-text">Mon - Sat | 9:00 AM - 9:00 PM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
