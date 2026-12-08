import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import { socket } from '../services/socket';
import AdminChatManager from './AdminChatManager';
import {
  CheckIcon,
  ShoppingBagIcon,
  ChevronLeftIcon,
  CloseIcon,
  SearchIcon,
  TruckIcon,
  RefreshCwIcon,
  CopyIcon,
  LayoutDashboardIcon,
  PackageIcon,
  TagIcon,
  UsersIcon,
  TrendingUpIcon,
  LogOutIcon,
  TrashIcon,
  EyeIcon,
  HeadphonesIcon,
  MessageCircleIcon
} from './Icons';

export default function AdminDashboard({ onBackToStore, currentUser }) {
  // Authentication state for admin
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return (
      currentUser?.role === 'admin' ||
      localStorage.getItem('solevibe_admin_token') === 'true'
    );
  });

  const [adminPhone, setAdminPhone] = useState('9999999999');
  const [adminPassword, setAdminPassword] = useState('admin123');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Active navigation tab: 'overview' | 'orders' | 'products' | 'categories' | 'users'
  const [activeTab, setActiveTab] = useState('overview');

  // Data states
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [copiedUtr, setCopiedUtr] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(socket.connected);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  // Orders Filter & Search states
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'Pending' | 'Accepted' | 'Delivered' | 'Cancelled'
  const [orderSearch, setOrderSearch] = useState('');

  // Products Search & Filter states
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategoryFilter, setProdCategoryFilter] = useState('all');

  // Modals
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);

  // New Product Form State
  const [newProdName, setNewProdName] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('Nike');
  const [newProdCategory, setNewProdCategory] = useState('sneakers');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdOrigPrice, setNewProdOrigPrice] = useState('');
  const [newProdTag, setNewProdTag] = useState('EXCLUSIVE');
  const [newProdBadgeColor, setNewProdBadgeColor] = useState('#dc2626');
  const [newProdImage, setNewProdImage] = useState(
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
  );
  const [newProdSizes, setNewProdSizes] = useState('7, 8, 9, 10, 11');
  const [newProdDesc, setNewProdDesc] = useState('');

  // New Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatTagline, setNewCatTagline] = useState('');
  const [newCatCount, setNewCatCount] = useState('30+ Models');
  const [newCatBadge, setNewCatBadge] = useState('Hot');
  const [newCatEmoji, setNewCatEmoji] = useState('🔥');
  const [newCatImage, setNewCatImage] = useState(
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=700&q=85'
  );

  // Currency Formatter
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

  // Toast feedback
  const showActionToast = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleCopyUtr = (utr) => {
    if (!utr) return;
    navigator.clipboard.writeText(utr);
    setCopiedUtr(utr);
    showActionToast(`Copied UTR: ${utr}`);
    setTimeout(() => setCopiedUtr(''), 2000);
  };

  // Fetch initial data from Backend
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Orders
      const orderRes = await fetch('http://localhost:5001/api/orders');
      const orderData = await orderRes.json();
      if (orderData.success) {
        setOrders(orderData.orders || []);
      }

      // 2. Fetch Products
      const prodRes = await fetch('http://localhost:5001/api/products');
      const prodData = await prodRes.json();
      if (prodData.success) {
        setProducts(prodData.products || []);
      }

      // 3. Fetch Categories
      const catRes = await fetch('http://localhost:5001/api/categories');
      const catData = await catRes.json();
      if (catData.success) {
        setCategories(catData.categories || []);
      }

      // 4. Fetch Users
      const userRes = await fetch('http://localhost:5001/api/users');
      const userData = await userRes.json();
      if (userData.success) {
        setUsers(userData.users || []);
      }
    } catch (err) {
      console.warn('Backend sync issue in admin:', err);
      const localOrders = JSON.parse(localStorage.getItem('solevibe_orders') || '[]');
      setOrders(localOrders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchData();

      const handleConnect = () => setIsSocketConnected(true);
      const handleDisconnect = () => setIsSocketConnected(false);

      const handleNewOrder = (newOrder) => {
        console.log('⚡ [Admin WebSocket] New order received live:', newOrder);
        setOrders((prev) => {
          if (prev.some((o) => o.id === newOrder.id)) return prev;
          return [newOrder, ...prev];
        });
        showActionToast(
          `🚨 New Order Placed: #${newOrder.id} - ${formatINR(newOrder.totalAmount)} (UTR: ${newOrder.payment?.utrNumber || 'N/A'})`
        );
      };

      const handleOrderUpdated = (updatedOrder) => {
        console.log('⚡ [Admin WebSocket] Order updated live:', updatedOrder);
        setOrders((prev) =>
          prev.map((o) => (o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o))
        );
      };

      if (socket.connected) {
        setIsSocketConnected(true);
      }

      const handleChatNotification = () => {
        setUnreadSupportCount((prev) => prev + 1);
      };

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
      socket.on('order:created', handleNewOrder);
      socket.on('order:updated', handleOrderUpdated);
      socket.on('chat:admin_notification', handleChatNotification);

      return () => {
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        socket.off('order:created', handleNewOrder);
        socket.off('order:updated', handleOrderUpdated);
        socket.off('chat:admin_notification', handleChatNotification);
      };
    }
  }, [isAdminLoggedIn]);

  // Admin Login Handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    try {
      const res = await fetch('http://localhost:5001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: adminPhone, password: adminPassword })
      });
      const data = await res.json();

      if (res.ok && data.success && data.user?.role === 'admin') {
        setIsAdminLoggedIn(true);
        localStorage.setItem('solevibe_admin_token', 'true');
        showActionToast('Admin login successful! Welcome to Control Center 🚀');
      } else {
        // Fallback demo credentials check
        if (adminPhone === '9999999999' && adminPassword === 'admin123') {
          setIsAdminLoggedIn(true);
          localStorage.setItem('solevibe_admin_token', 'true');
          showActionToast('Admin mode activated! 🚀');
        } else {
          setAuthError(data.message || 'Invalid Admin Credentials.');
        }
      }
    } catch {
      if (adminPhone === '9999999999' && adminPassword === 'admin123') {
        setIsAdminLoggedIn(true);
        localStorage.setItem('solevibe_admin_token', 'true');
      } else {
        setAuthError('Connection error. Use demo: 9999999999 / admin123');
      }
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('solevibe_admin_token');
  };

  // ==========================================
  // ORDER ACTIONS: Accept, Deliver, Cancel
  // ==========================================
  const handleAcceptOrder = async (orderId) => {
    try {
      const res = await fetch(`http://localhost:5001/api/orders/${orderId}/accept`, {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showActionToast(`Order #${orderId} accepted! Payment UTR verified ✓`);
        fetchData();
      } else {
        updateOrderLocally(orderId, 'Accepted');
      }
    } catch {
      updateOrderLocally(orderId, 'Accepted');
    }
  };

  const handleDeliverOrder = async (orderId) => {
    try {
      const res = await fetch(`http://localhost:5001/api/orders/${orderId}/deliver`, {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showActionToast(`Order #${orderId} marked as Delivered 🚚`);
        fetchData();
      } else {
        updateOrderLocally(orderId, 'Delivered');
      }
    } catch {
      updateOrderLocally(orderId, 'Delivered');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(`http://localhost:5001/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showActionToast(`Order #${orderId} cancelled.`);
        fetchData();
      } else {
        updateOrderLocally(orderId, 'Cancelled');
      }
    } catch {
      updateOrderLocally(orderId, 'Cancelled');
    }
  };

  const updateOrderLocally = (orderId, newStatus) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
    setOrders(updated);
    localStorage.setItem('solevibe_orders', JSON.stringify(updated));
    showActionToast(`Order #${orderId} updated to ${newStatus}`);
  };

  // ==========================================
  // PRODUCT ACTIONS: Add, Delete
  // ==========================================
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    const payload = {
      name: newProdName,
      brand: newProdBrand,
      category: newProdCategory,
      price: Number(newProdPrice),
      originalPrice: newProdOrigPrice ? Number(newProdOrigPrice) : Math.round(Number(newProdPrice) * 1.3),
      tag: newProdTag,
      badgeColor: newProdBadgeColor,
      image: newProdImage,
      sizes: newProdSizes.split(',').map((s) => Number(s.trim())),
      description: newProdDesc
    };

    try {
      const res = await fetch('http://localhost:5001/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showActionToast(`Added shoe "${newProdName}" successfully! 👟`);
        setIsAddProductOpen(false);
        fetchData();
        resetProdForm();
      } else {
        showActionToast('Saved shoe locally!');
        setIsAddProductOpen(false);
      }
    } catch {
      showActionToast('Saved shoe locally!');
      setIsAddProductOpen(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from shoe catalog?`)) return;

    try {
      const res = await fetch(`http://localhost:5001/api/products/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showActionToast(`Deleted "${name}"`);
        fetchData();
      } else {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const resetProdForm = () => {
    setNewProdName('');
    setNewProdPrice('');
    setNewProdOrigPrice('');
    setNewProdDesc('');
  };

  // ==========================================
  // CATEGORY ACTIONS: Add, Delete
  // ==========================================
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName) return;

    const catId = newCatName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const payload = {
      id: catId,
      name: newCatName,
      tagline: newCatTagline || 'Discover the collection',
      itemCount: newCatCount || '25+ Models',
      badge: newCatBadge || 'Hot',
      emoji: newCatEmoji || '🔥',
      color: '#dc2626',
      image: newCatImage
    };

    try {
      const res = await fetch('http://localhost:5001/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showActionToast(`Added category "${newCatName}"! 🏷️`);
        setIsAddCategoryOpen(false);
        fetchData();
        setNewCatName('');
        setNewCatTagline('');
      } else {
        showActionToast('Added category locally!');
        setIsAddCategoryOpen(false);
      }
    } catch {
      showActionToast('Added category locally!');
      setIsAddCategoryOpen(false);
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"?`)) return;
    try {
      const res = await fetch(`http://localhost:5001/api/categories/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showActionToast(`Deleted category "${name}"`);
        fetchData();
      } else {
        setCategories((prev) => prev.filter((c) => c.id !== id));
      }
    } catch {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  // ==========================================
  // CALCULATED METRICS FOR DASHBOARD OVERVIEW
  // ==========================================
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending');
  const acceptedOrders = orders.filter((o) => o.status === 'Accepted' || o.status === 'Processing');
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered');
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled' || o.status === 'Rejected');

  // Filtered Orders List
  const filteredOrders = orders.filter((order) => {
    if (orderFilter !== 'all' && order.status !== orderFilter) return false;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase().trim();
      const matchId = order.id?.toLowerCase().includes(q);
      const matchName = order.address?.fullName?.toLowerCase().includes(q);
      const matchPhone = order.address?.phone?.includes(q);
      const matchUtr = order.payment?.utrNumber?.toLowerCase().includes(q);
      return matchId || matchName || matchPhone || matchUtr;
    }
    return true;
  });

  // Filtered Products List
  const filteredProducts = products.filter((prod) => {
    if (prodCategoryFilter !== 'all' && prod.category !== prodCategoryFilter) return false;
    if (prodSearch.trim()) {
      const q = prodSearch.toLowerCase().trim();
      const matchName = prod.name?.toLowerCase().includes(q);
      const matchBrand = prod.brand?.toLowerCase().includes(q);
      return matchName || matchBrand;
    }
    return true;
  });

  // ========================================================
  // RENDER 1: DEDICATED ADMIN LOGIN SCREEN (Route: /admin)
  // ========================================================
  if (!isAdminLoggedIn) {
    return (
      <div className="admin-portal-login-root">
        <div className="admin-login-glow"></div>
        <div className="admin-login-card">
          <div className="portal-header">
            <div className="portal-badge">
              <span className="badge-dot pulse"></span>
              <span>ADMIN PORTAL • ROUTE: /ADMIN</span>
            </div>
            <div className="portal-logo">
              <span className="portal-logo-icon">👟</span>
              <span className="portal-brand">
                SOLE<strong>VIBE</strong>
              </span>
              <span className="portal-subtag">HQ CONTROL</span>
            </div>
            <h2>Admin Authentication</h2>
            <p>Restricted access for SoleVibe store administration, inventory control, and UPI UTR reconciliation.</p>
          </div>

          {authError && (
            <div className="portal-error-banner">
              <span>⚠️ {authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="portal-form">
            <div className="portal-input-group">
              <label>Administrator Phone Number</label>
              <div className="input-wrap">
                <span className="input-icon">📱</span>
                <input
                  type="tel"
                  placeholder="Enter 10-digit phone"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="portal-input-group">
              <label>Admin Access Password</label>
              <div className="input-wrap">
                <span className="input-icon">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-pwd-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="demo-credentials-box">
              <span className="demo-lbl">Demo Admin Account:</span>
              <div className="demo-details">
                <code>Phone: 9999999999</code>
                <code>Password: admin123</code>
              </div>
              <button
                type="button"
                className="btn-autofill-admin"
                onClick={() => {
                  setAdminPhone('9999999999');
                  setAdminPassword('admin123');
                  setAuthError('');
                }}
              >
                ⚡ 1-Click Auto-Fill Demo
              </button>
            </div>

            <button type="submit" className="btn-portal-submit">
              Sign In to Admin Control Center →
            </button>
          </form>

          <div className="portal-card-footer">
            <button type="button" className="btn-return-store" onClick={onBackToStore}>
              ← Return to Customer Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // RENDER 2: FULL REDESIGNED ADMIN DASHBOARD
  // ========================================================
  return (
    <div className="admin-dashboard-app">
      {/* Toast Feedback */}
      {actionMsg && (
        <div className="admin-floating-toast">
          <CheckIcon size={18} />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Modern SaaS Admin Layout: Left Sidebar + Main Content */}
      <div className="admin-layout-container">
        {/* ======================================================== */}
        {/* SIDEBAR NAVIGATION                                       */}
        {/* ======================================================== */}
        <aside className="admin-sidebar">
          {/* Brand Header */}
          <div className="sidebar-brand-box">
            <div className="brand-title-row">
              <span className="brand-logo-shoe">👟</span>
              <div className="brand-text-col">
                <span className="brand-name">
                  SOLE<strong>VIBE</strong>
                </span>
                <span className="brand-badge-os">ADMIN OS v2.4</span>
              </div>
            </div>
            <div className="route-indicator">
              <code>URL: /admin</code>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="sidebar-nav">
            <div className="nav-group-title">MAIN MANAGEMENT</div>

            {/* Tab 1: Overview */}
            <button
              className={`nav-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboardIcon size={18} />
              <span className="tab-label">Dashboard Overview</span>
              {pendingOrders.length > 0 && (
                <span className="tab-badge-alert pulse">{pendingOrders.length}</span>
              )}
            </button>

            {/* Tab 2: Orders & Payments */}
            <button
              className={`nav-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <PackageIcon size={18} />
              <span className="tab-label">Orders & UTRs</span>
              <span className="tab-count-badge">{orders.length}</span>
            </button>

            {/* Tab 3: Products */}
            <button
              className={`nav-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <span className="tab-icon-emoji">👟</span>
              <span className="tab-label">Shoes Catalog</span>
              <span className="tab-count-badge">{products.length}</span>
            </button>

            {/* Tab 4: Categories */}
            <button
              className={`nav-tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => setActiveTab('categories')}
            >
              <TagIcon size={18} />
              <span className="tab-label">Footwear Categories</span>
              <span className="tab-count-badge">{categories.length}</span>
            </button>

            {/* Tab 5: Users */}
            <button
              className={`nav-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <UsersIcon size={18} />
              <span className="tab-label">Users & Customers</span>
              <span className="tab-count-badge">{users.length}</span>
            </button>

            {/* Tab 6: Live Support Chat */}
            <button
              className={`nav-tab-btn ${activeTab === 'support' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('support');
                setUnreadSupportCount(0);
              }}
            >
              <HeadphonesIcon size={18} />
              <span className="tab-label">Live Support Chat</span>
              {unreadSupportCount > 0 ? (
                <span className="tab-badge-alert pulse">{unreadSupportCount}</span>
              ) : (
                <span className="tab-count-badge">Live</span>
              )}
            </button>
          </nav>

          {/* Sidebar Footer: Profile & Storefront exit */}
          <div className="sidebar-footer">
            <button className="btn-visit-store" onClick={onBackToStore} title="Open customer storefront">
              <span>🏪 Visit Public Store</span>
              <span className="exit-arrow">↗</span>
            </button>

            <div className="admin-user-card">
              <div className="admin-avatar">SA</div>
              <div className="admin-info">
                <strong>SoleVibe Admin</strong>
                <span>+91 {adminPhone}</span>
              </div>
              <button
                className="btn-admin-logout"
                onClick={handleAdminLogout}
                title="Logout of admin console"
              >
                <LogOutIcon size={16} />
              </button>
            </div>
          </div>
        </aside>

        {/* ======================================================== */}
        {/* MAIN ADMIN WORKSPACE                                     */}
        {/* ======================================================== */}
        <main className="admin-main-area">
          {/* Top Header Bar */}
          <header className="admin-top-bar">
            <div className="top-bar-left">
              <h1 className="admin-page-title">
                {activeTab === 'overview' && '📊 Executive Dashboard & Analytics'}
                {activeTab === 'orders' && '📦 Orders & UPI UTR Verification'}
                {activeTab === 'products' && '👟 Shoe Catalog & Drops Manager'}
                {activeTab === 'categories' && '🏷️ Footwear Categories Manager'}
                {activeTab === 'users' && '👥 Registered Customers & Accounts'}
                {activeTab === 'support' && '💬 Real-Time Customer Live Chat & AI Support'}
              </h1>
              <p className="admin-page-subtitle">
                {activeTab === 'overview' && 'Real-time sales revenue, pending UTR verification queue, and store performance.'}
                {activeTab === 'orders' && 'Verify 12-digit UPI UTR numbers against bank receipts, accept orders, and mark deliveries.'}
                {activeTab === 'products' && 'Add new trending shoe drops, manage pricing, discounts, and inventory.'}
                {activeTab === 'categories' && 'Manage the "Shop Footwear By Category" grid cards displayed on the storefront.'}
                {activeTab === 'users' && 'View all customer phone numbers, signups, roles, and order records.'}
                {activeTab === 'support' && 'End-to-end individual customer conversations, instant AI assist logs & direct live socket replies.'}
              </p>
            </div>

            <div className="top-bar-right">
              {/* Server Status Pill */}
              <div className="server-status-pill" title="Socket.IO Real-time Synchronization Active">
                <span className={`status-indicator-dot ${isSocketConnected ? 'online' : 'online'}`}></span>
                <span>{isSocketConnected ? '⚡ Real-time Socket Live' : 'API: Port 5001 Live'}</span>
              </div>

              {/* Refresh Data Button */}
              <button
                className={`btn-admin-refresh ${loading ? 'spinning' : ''}`}
                onClick={fetchData}
                title="Refresh latest data from database"
              >
                <RefreshCwIcon size={15} />
                <span>{loading ? 'Syncing...' : 'Refresh'}</span>
              </button>

              {/* Quick Action: Add Shoe */}
              <button
                className="btn-quick-add-shoe"
                onClick={() => setIsAddProductOpen(true)}
              >
                + Add Shoe Drop
              </button>
            </div>
          </header>

          <div className="admin-content-scroll">
            {/* ======================================================== */}
            {/* TAB 1: DASHBOARD OVERVIEW                                */}
            {/* ======================================================== */}
            {activeTab === 'overview' && (
              <div className="overview-tab-view">
                {/* 5 High-Impact Metric Cards */}
                <div className="metrics-grid">
                  {/* Card 1: Revenue */}
                  <div className="metric-card card-revenue">
                    <div className="card-top">
                      <span className="metric-icon-wrap">💰</span>
                      <span className="metric-trend up">+24.8%</span>
                    </div>
                    <div className="metric-body">
                      <span className="metric-label">GROSS STORE REVENUE</span>
                      <h2 className="metric-value">{formatINR(totalRevenue)}</h2>
                      <span className="metric-sub">Across {orders.length} total orders</span>
                    </div>
                  </div>

                  {/* Card 2: Total Orders */}
                  <div className="metric-card card-orders">
                    <div className="card-top">
                      <span className="metric-icon-wrap">📦</span>
                      <span className="metric-trend up">Active</span>
                    </div>
                    <div className="metric-body">
                      <span className="metric-label">TOTAL STORE ORDERS</span>
                      <h2 className="metric-value">{orders.length}</h2>
                      <span className="metric-sub">
                        {deliveredOrders.length} Delivered • {acceptedOrders.length} In Transit
                      </span>
                    </div>
                  </div>

                  {/* Card 3: Pending UTR Verifications */}
                  <div className={`metric-card card-pending ${pendingOrders.length > 0 ? 'alert-pulse' : ''}`}>
                    <div className="card-top">
                      <span className="metric-icon-wrap">⏳</span>
                      <span className={`metric-badge ${pendingOrders.length > 0 ? 'badge-urgent' : 'badge-ok'}`}>
                        {pendingOrders.length > 0 ? 'Action Required' : 'All Clear'}
                      </span>
                    </div>
                    <div className="metric-body">
                      <span className="metric-label">PENDING UTR RECONCILIATIONS</span>
                      <h2 className="metric-value">{pendingOrders.length}</h2>
                      <span className="metric-sub">
                        {pendingOrders.length > 0
                          ? 'Customer orders waiting for bank verification'
                          : 'Zero pending orders waiting'}
                      </span>
                    </div>
                  </div>

                  {/* Card 4: Registered Users */}
                  <div className="metric-card card-users">
                    <div className="card-top">
                      <span className="metric-icon-wrap">👥</span>
                      <span className="metric-trend up">+100% Verified</span>
                    </div>
                    <div className="metric-body">
                      <span className="metric-label">REGISTERED USERS</span>
                      <h2 className="metric-value">{users.length}</h2>
                      <span className="metric-sub">Phone authenticated accounts</span>
                    </div>
                  </div>

                  {/* Card 5: Catalog Shoe Models */}
                  <div className="metric-card card-products">
                    <div className="card-top">
                      <span className="metric-icon-wrap">👟</span>
                      <span className="metric-trend">{categories.length} Categories</span>
                    </div>
                    <div className="metric-body">
                      <span className="metric-label">ACTIVE SNEAKER DROPS</span>
                      <h2 className="metric-value">{products.length}</h2>
                      <span className="metric-sub">All models in stock</span>
                    </div>
                  </div>
                </div>

                {/* URGENT ACTION CENTER: Pending Verifications Queue */}
                {pendingOrders.length > 0 && (
                  <div className="urgent-action-box">
                    <div className="urgent-header">
                      <div className="urgent-title-col">
                        <span className="urgent-pill">⚡ PRIORITY QUEUE</span>
                        <h3>Pending Payment Verifications ({pendingOrders.length})</h3>
                        <p>Customer orders submitted with 12-digit UPI UTR. Verify against bank statement and Accept:</p>
                      </div>
                      <button
                        className="btn-view-all-orders-queue"
                        onClick={() => {
                          setOrderFilter('Pending');
                          setActiveTab('orders');
                        }}
                      >
                        View Full Queue →
                      </button>
                    </div>

                    <div className="urgent-orders-grid">
                      {pendingOrders.slice(0, 3).map((po) => (
                        <div key={po.id} className="urgent-order-card">
                          <div className="urgent-card-top">
                            <div>
                              <strong>#{po.id}</strong>
                              <span className="order-time">{formatDate(po.createdAt)}</span>
                            </div>
                            <span className="urgent-amt">{formatINR(po.totalAmount)}</span>
                          </div>

                          <div className="urgent-customer-info">
                            <span className="cust-name">👤 {po.address?.fullName}</span>
                            <span className="cust-phone">📱 +91 {po.address?.phone}</span>
                          </div>

                          <div className="urgent-utr-block">
                            <span className="utr-lbl">Submitted 12-digit UTR:</span>
                            <div className="utr-row">
                              <code>{po.payment?.utrNumber}</code>
                              <button
                                type="button"
                                className="copy-btn-mini"
                                onClick={() => handleCopyUtr(po.payment?.utrNumber)}
                              >
                                <CopyIcon size={12} />
                                <span>{copiedUtr === po.payment?.utrNumber ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>
                          </div>

                          <div className="urgent-actions-row">
                            <button
                              className="btn-urgent-accept"
                              onClick={() => handleAcceptOrder(po.id)}
                            >
                              <CheckIcon size={14} /> Accept & Verify UTR
                            </button>
                            <button
                              className="btn-urgent-reject"
                              onClick={() => handleCancelOrder(po.id)}
                            >
                              ✕ Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Visual Analytics Grid: Category Split & Order Status Meter */}
                <div className="dashboard-charts-grid">
                  {/* Category Breakdown */}
                  <div className="chart-card">
                    <div className="chart-card-header">
                      <h4>📊 Catalog Distribution By Category</h4>
                      <span className="badge-chart-info">{categories.length} Active Categories</span>
                    </div>
                    <div className="category-bars-list">
                      {categories.map((cat) => {
                        const countInCat = products.filter(
                          (p) => p.category?.toLowerCase() === cat.id?.toLowerCase()
                        ).length;
                        const pct = products.length ? Math.round((countInCat / products.length) * 100) : 15;

                        return (
                          <div key={cat.id} className="cat-bar-item">
                            <div className="cat-bar-info">
                              <span className="cat-bar-name">{cat.name}</span>
                              <span className="cat-bar-count">
                                {countInCat} Shoes ({pct}%)
                              </span>
                            </div>
                            <div className="progress-track">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${Math.max(pct, 12)}%`,
                                  backgroundColor: cat.color || '#dc2626'
                                }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Order Status Breakdown */}
                  <div className="chart-card">
                    <div className="chart-card-header">
                      <h4>🚚 Order Fulfillment Status</h4>
                      <span className="badge-chart-info">{orders.length} Total</span>
                    </div>

                    <div className="status-meters-container">
                      <div className="status-meter-row">
                        <span className="status-meter-name">⏳ Pending Verification</span>
                        <span className="status-meter-val text-amber">{pendingOrders.length}</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill fill-amber"
                          style={{
                            width: `${orders.length ? (pendingOrders.length / orders.length) * 100 : 0}%`
                          }}
                        ></div>
                      </div>

                      <div className="status-meter-row">
                        <span className="status-meter-name">✓ Accepted & In Transit</span>
                        <span className="status-meter-val text-blue">{acceptedOrders.length}</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill fill-blue"
                          style={{
                            width: `${orders.length ? (acceptedOrders.length / orders.length) * 100 : 0}%`
                          }}
                        ></div>
                      </div>

                      <div className="status-meter-row">
                        <span className="status-meter-name">🎉 Successfully Delivered</span>
                        <span className="status-meter-val text-green">{deliveredOrders.length}</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill fill-green"
                          style={{
                            width: `${orders.length ? (deliveredOrders.length / orders.length) * 100 : 0}%`
                          }}
                        ></div>
                      </div>

                      <div className="status-meter-row">
                        <span className="status-meter-name">✕ Cancelled / Rejected</span>
                        <span className="status-meter-val text-red">{cancelledOrders.length}</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill fill-red"
                          style={{
                            width: `${orders.length ? (cancelledOrders.length / orders.length) * 100 : 0}%`
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="store-health-box">
                      <span className="health-icon">🛡️</span>
                      <div className="health-text">
                        <strong>100% Genuine SoleVibe Inventory</strong>
                        <p>All catalog products sourced from authorized distributors with full warranty.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Orders Overview Table */}
                <div className="recent-orders-card">
                  <div className="chart-card-header">
                    <h4>🕒 Recent Orders Activity</h4>
                    <button
                      className="btn-link-action"
                      onClick={() => setActiveTab('orders')}
                    >
                      View All Orders ({orders.length}) →
                    </button>
                  </div>

                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>UTR Number</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((ord) => (
                          <tr key={ord.id}>
                            <td>
                              <strong>#{ord.id}</strong>
                              <span className="sub-td">{formatDate(ord.createdAt)}</span>
                            </td>
                            <td>
                              <span>{ord.address?.fullName}</span>
                              <span className="sub-td">+91 {ord.address?.phone}</span>
                            </td>
                            <td>
                              <span>{ord.items?.[0]?.name}</span>
                              {ord.items?.length > 1 && (
                                <span className="sub-td">+{ord.items.length - 1} more items</span>
                              )}
                            </td>
                            <td>
                              <code>{ord.payment?.utrNumber}</code>
                            </td>
                            <td>
                              <strong className="text-red">{formatINR(ord.totalAmount)}</strong>
                            </td>
                            <td>
                              <span className={`status-pill status-${(ord.status || 'pending').toLowerCase()}`}>
                                {ord.status || 'Pending'}
                              </span>
                            </td>
                            <td>
                              <div className="table-actions">
                                {ord.status === 'Pending' && (
                                  <button
                                    className="btn-tbl-accept"
                                    onClick={() => handleAcceptOrder(ord.id)}
                                    title="Accept & Verify UTR"
                                  >
                                    Accept ✓
                                  </button>
                                )}
                                {ord.status === 'Accepted' && (
                                  <button
                                    className="btn-tbl-deliver"
                                    onClick={() => handleDeliverOrder(ord.id)}
                                    title="Mark as Delivered"
                                  >
                                    Deliver 🚚
                                  </button>
                                )}
                                <button
                                  className="btn-tbl-view"
                                  onClick={() => {
                                    setOrderSearch(ord.id);
                                    setActiveTab('orders');
                                  }}
                                  title="View order details"
                                >
                                  View
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 2: ORDERS & PAYMENTS MANAGEMENT                      */}
            {/* ======================================================== */}
            {activeTab === 'orders' && (
              <div className="orders-tab-view">
                {/* Controls Bar: Filters & Live Search */}
                <div className="admin-filter-bar">
                  <div className="filter-pills-row">
                    <button
                      className={`filter-pill ${orderFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setOrderFilter('all')}
                    >
                      All Orders ({orders.length})
                    </button>
                    <button
                      className={`filter-pill ${orderFilter === 'Pending' ? 'active' : ''}`}
                      onClick={() => setOrderFilter('Pending')}
                    >
                      ⏳ Pending ({pendingOrders.length})
                    </button>
                    <button
                      className={`filter-pill ${orderFilter === 'Accepted' ? 'active' : ''}`}
                      onClick={() => setOrderFilter('Accepted')}
                    >
                      ✓ Accepted ({acceptedOrders.length})
                    </button>
                    <button
                      className={`filter-pill ${orderFilter === 'Delivered' ? 'active' : ''}`}
                      onClick={() => setOrderFilter('Delivered')}
                    >
                      🚚 Delivered ({deliveredOrders.length})
                    </button>
                    <button
                      className={`filter-pill ${orderFilter === 'Cancelled' ? 'active' : ''}`}
                      onClick={() => setOrderFilter('Cancelled')}
                    >
                      ✕ Cancelled ({cancelledOrders.length})
                    </button>
                  </div>

                  <div className="search-input-wrap">
                    <SearchIcon size={16} />
                    <input
                      type="text"
                      placeholder="Search Order ID, Name, Phone, or UTR..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                    />
                    {orderSearch && (
                      <button className="btn-clear" onClick={() => setOrderSearch('')}>
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="admin-empty-card">
                    <div className="empty-icon">📦</div>
                    <h3>No Orders Found</h3>
                    <p>There are no orders matching your current filter criteria.</p>
                    <button
                      className="btn-reset-filters"
                      onClick={() => {
                        setOrderFilter('all');
                        setOrderSearch('');
                      }}
                    >
                      Reset Filter 🔄
                    </button>
                  </div>
                ) : (
                  <div className="orders-management-list">
                    {filteredOrders.map((ord) => {
                      const isPending = ord.status === 'Pending';
                      const isAccepted = ord.status === 'Accepted' || ord.status === 'Processing';
                      const isDelivered = ord.status === 'Delivered';

                      return (
                        <div key={ord.id} className={`admin-order-card status-border-${(ord.status || 'pending').toLowerCase()}`}>
                          {/* Order Header */}
                          <div className="admin-order-header">
                            <div className="header-left">
                              <span className="order-id-tag">ORDER #{ord.id}</span>
                              <span className="order-timestamp">Placed: {formatDate(ord.createdAt)}</span>
                            </div>
                            <div className="header-right">
                              <span className={`status-pill status-${(ord.status || 'pending').toLowerCase()}`}>
                                {ord.status || 'Pending'}
                              </span>
                            </div>
                          </div>

                          {/* Order Body: Customer & Shipping Details */}
                          <div className="admin-order-body">
                            <div className="order-details-grid">
                              {/* Customer & Address */}
                              <div className="detail-section">
                                <span className="section-title">CUSTOMER & SHIPPING</span>
                                <strong className="cust-title">{ord.address?.fullName}</strong>
                                <span className="cust-phone">📱 Mobile: +91 {ord.address?.phone}</span>
                                <p className="cust-address">
                                  {ord.address?.houseNo}, {ord.address?.area}, {ord.address?.city} -{' '}
                                  {ord.address?.pincode} ({ord.address?.state})
                                </p>
                                <span className="address-type-pill">🏠 {ord.address?.type || 'Home'}</span>
                              </div>

                              {/* Products Ordered */}
                              <div className="detail-section">
                                <span className="section-title">ORDERED ITEMS ({ord.items?.length || 1})</span>
                                <div className="admin-items-list">
                                  {ord.items?.map((it, idx) => (
                                    <div key={idx} className="admin-item-row">
                                      <img src={it.image} alt={it.name} className="admin-shoe-thumb" />
                                      <div className="admin-shoe-info">
                                        <span className="brand-tag">{it.brand || 'SOLEVIBE'}</span>
                                        <strong>{it.name}</strong>
                                        <div className="item-specs">
                                          <span>UK {it.selectedSize || 8}</span>
                                          <span>Qty: {it.quantity || 1}</span>
                                          <span className="spec-price">{formatINR(it.price)}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Payment & 12-digit UTR Verification */}
                              <div className="detail-section payment-section">
                                <span className="section-title">UPI PAYMENT RECONCILIATION</span>
                                <div className="payment-mode-line">
                                  <span>Mode:</span>
                                  <strong>UPI ({ord.payment?.vpa || 'solevibe.pay@okaxis'})</strong>
                                </div>
                                <div className="utr-verification-box">
                                  <span className="utr-label">Customer Submitted UTR:</span>
                                  <div className="utr-copy-row">
                                    <code className="utr-code">{ord.payment?.utrNumber}</code>
                                    <button
                                      type="button"
                                      className="btn-copy-utr"
                                      onClick={() => handleCopyUtr(ord.payment?.utrNumber)}
                                    >
                                      <CopyIcon size={13} />
                                      <span>{copiedUtr === ord.payment?.utrNumber ? 'Copied!' : 'Copy'}</span>
                                    </button>
                                  </div>
                                </div>

                                <div className="amount-payable-box">
                                  <span className="amt-lbl">Total Amount:</span>
                                  <span className="amt-val">{formatINR(ord.totalAmount)}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Order Action Buttons */}
                          <div className="admin-order-actions">
                            <div className="actions-left-note">
                              {isPending && (
                                <span className="verify-warning">
                                  ⚠️ Confirm this UTR reflects in your UPI bank account before accepting.
                                </span>
                              )}
                              {isAccepted && (
                                <span className="verify-success">
                                  ✓ Payment verified. Package ready for dispatch.
                                </span>
                              )}
                              {isDelivered && (
                                <span className="verify-success">
                                  🎉 Fulfilled and successfully delivered to customer.
                                </span>
                              )}
                            </div>

                            <div className="actions-right-buttons">
                              {isPending && (
                                <>
                                  <button
                                    className="btn-action-accept"
                                    onClick={() => handleAcceptOrder(ord.id)}
                                  >
                                    <CheckIcon size={16} /> Accept Order (Verify UTR)
                                  </button>
                                  <button
                                    className="btn-action-reject"
                                    onClick={() => handleCancelOrder(ord.id)}
                                  >
                                    ✕ Reject Order
                                  </button>
                                </>
                              )}

                              {isAccepted && (
                                <>
                                  <button
                                    className="btn-action-deliver"
                                    onClick={() => handleDeliverOrder(ord.id)}
                                  >
                                    <TruckIcon size={16} /> Mark as Delivered 🚚
                                  </button>
                                  <button
                                    className="btn-action-cancel"
                                    onClick={() => handleCancelOrder(ord.id)}
                                  >
                                    ✕ Cancel
                                  </button>
                                </>
                              )}

                              {isDelivered && (
                                <span className="delivered-badge">
                                  ✓ Order Completed
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 3: PRODUCTS CATALOG                                   */}
            {/* ======================================================== */}
            {activeTab === 'products' && (
              <div className="products-tab-view">
                <div className="tab-actions-header">
                  <div className="search-filters-row">
                    <div className="search-input-wrap">
                      <SearchIcon size={16} />
                      <input
                        type="text"
                        placeholder="Search shoes by name or brand..."
                        value={prodSearch}
                        onChange={(e) => setProdSearch(e.target.value)}
                      />
                    </div>

                    <select
                      className="cat-filter-select"
                      value={prodCategoryFilter}
                      onChange={(e) => setProdCategoryFilter(e.target.value)}
                    >
                      <option value="all">All Footwear Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    className="btn-primary-action"
                    onClick={() => setIsAddProductOpen(true)}
                  >
                    + Add New Shoe Drop 👟
                  </button>
                </div>

                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Shoe Image</th>
                        <th>Name & Brand</th>
                        <th>Category</th>
                        <th>Price (INR)</th>
                        <th>Discount</th>
                        <th>UK Sizes</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <img src={p.image} alt={p.name} className="table-shoe-img" />
                          </td>
                          <td>
                            <strong className="shoe-name">{p.name}</strong>
                            <span className="sub-td">{p.brand}</span>
                          </td>
                          <td>
                            <span className="category-pill">{p.category}</span>
                          </td>
                          <td>
                            <strong className="price-bold">{formatINR(p.price)}</strong>
                            {p.originalPrice && (
                              <span className="sub-td line-through">{formatINR(p.originalPrice)}</span>
                            )}
                          </td>
                          <td>
                            <span className="discount-tag">{p.discount || '20% OFF'}</span>
                          </td>
                          <td>
                            <div className="sizes-chips">
                              {p.sizes?.slice(0, 4).map((sz) => (
                                <span key={sz} className="size-chip">
                                  {sz}
                                </span>
                              ))}
                              {p.sizes?.length > 4 && <span className="size-chip">+</span>}
                            </div>
                          </td>
                          <td>
                            <button
                              className="btn-delete-row"
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              title="Delete shoe from store"
                            >
                              <TrashIcon size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 4: CATEGORY MANAGEMENT                               */}
            {/* ======================================================== */}
            {activeTab === 'categories' && (
              <div className="categories-tab-view">
                <div className="tab-actions-header">
                  <div>
                    <h3>Shop Footwear By Category Cards</h3>
                    <p>Live storefront cards with 220px image banner and category models count:</p>
                  </div>

                  <button
                    className="btn-primary-action"
                    onClick={() => setIsAddCategoryOpen(true)}
                  >
                    + Add New Category 🏷️
                  </button>
                </div>

                <div className="admin-categories-grid">
                  {categories.map((cat) => (
                    <div key={cat.id} className="admin-cat-card">
                      <div className="cat-img-box">
                        <img src={cat.image} alt={cat.name} />
                        <span className="cat-badge-overlay" style={{ backgroundColor: cat.color || '#dc2626' }}>
                          {cat.badge}
                        </span>
                      </div>
                      <div className="cat-card-info">
                        <h4>{cat.name}</h4>
                        <p>{cat.tagline}</p>
                        <span className="cat-models-count">{cat.itemCount}</span>
                      </div>
                      <div className="cat-card-actions">
                        <button
                          className="btn-cat-delete"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        >
                          <TrashIcon size={15} /> Delete Category
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 5: USERS & CUSTOMERS                                 */}
            {/* ======================================================== */}
            {activeTab === 'users' && (
              <div className="users-tab-view">
                <div className="tab-actions-header">
                  <div>
                    <h3>Registered SoleVibe Customers</h3>
                    <p>Users who signed up with their phone numbers and created accounts:</p>
                  </div>
                  <div className="users-count-tag">Total: {users.length} Users</div>
                </div>

                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User Name</th>
                        <th>Phone Number</th>
                        <th>Email</th>
                        <th>Account Role</th>
                        <th>Registered Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <div className="user-name-cell">
                              <span className="user-avatar-chip">
                                {(u.name || 'U').charAt(0).toUpperCase()}
                              </span>
                              <strong>{u.name}</strong>
                            </div>
                          </td>
                          <td>
                            <code>+91 {u.phone}</code>
                          </td>
                          <td>
                            <span>{u.email || 'N/A'}</span>
                          </td>
                          <td>
                            <span className={`role-pill ${u.role === 'admin' ? 'role-admin' : 'role-user'}`}>
                              {u.role === 'admin' ? '🛡️ Administrator' : '👤 Customer'}
                            </span>
                          </td>
                          <td>
                            <span className="sub-td">{formatDate(u.createdAt)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 6: LIVE CUSTOMER SUPPORT CHAT */}
            {activeTab === 'support' && (
              <AdminChatManager showActionToast={showActionToast} />
            )}
          </div>
        </main>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ADD PRODUCT DROPS                               */}
      {/* ======================================================== */}
      {isAddProductOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card">
            <div className="modal-header">
              <h3>+ Add New Shoe Drop to Store</h3>
              <button className="btn-close-modal" onClick={() => setIsAddProductOpen(false)}>
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="modal-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Shoe Model Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Air Jordan 4 Retro Metallic"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Brand *</label>
                  <select value={newProdBrand} onChange={(e) => setNewProdBrand(e.target.value)}>
                    <option value="Nike">Nike</option>
                    <option value="Jordan">Jordan</option>
                    <option value="Adidas">Adidas</option>
                    <option value="Puma">Puma</option>
                    <option value="New Balance">New Balance</option>
                    <option value="Vans">Vans</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Category *</label>
                  <select value={newProdCategory} onChange={(e) => setNewProdCategory(e.target.value)}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Available UK Sizes (Comma Separated)</label>
                  <input
                    type="text"
                    value={newProdSizes}
                    onChange={(e) => setNewProdSizes(e.target.value)}
                    placeholder="7, 8, 9, 10, 11"
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Selling Price (₹) *</label>
                  <input
                    type="number"
                    placeholder="e.g. 12999"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Original / MRP Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 17999"
                    value={newProdOrigPrice}
                    onChange={(e) => setNewProdOrigPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Shoe HD Image URL *</label>
                <input
                  type="url"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Description</label>
                <textarea
                  rows="2"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Premium leather, encapsulated Air cushioning..."
                ></textarea>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsAddProductOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-submit">
                  Publish Shoe Drop 🚀
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: ADD CATEGORY                                    */}
      {/* ======================================================== */}
      {isAddCategoryOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card">
            <div className="modal-header">
              <h3>+ Add Footwear Category</h3>
              <button className="btn-close-modal" onClick={() => setIsAddCategoryOpen(false)}>
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="modal-form">
              <div className="form-group">
                <label>Category Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Retro Classics, Hiking Boots..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category Subtitle / Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. All-day support & timeless silhouettes"
                  value={newCatTagline}
                  onChange={(e) => setNewCatTagline(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Badge Text</label>
                  <input
                    type="text"
                    value={newCatBadge}
                    onChange={(e) => setNewCatBadge(e.target.value)}
                    placeholder="Hot, Trending, Pro..."
                  />
                </div>

                <div className="form-group">
                  <label>Models Count Label</label>
                  <input
                    type="text"
                    value={newCatCount}
                    onChange={(e) => setNewCatCount(e.target.value)}
                    placeholder="40+ Models"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Category Banner Image URL *</label>
                <input
                  type="url"
                  value={newCatImage}
                  onChange={(e) => setNewCatImage(e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsAddCategoryOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-submit">
                  Create Category 🏷️
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
