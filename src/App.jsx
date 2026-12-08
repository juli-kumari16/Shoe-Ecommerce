import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Banner from './components/Banner';
import Categories from './components/Categories';
import PromoBanner from './components/PromoBanner';
import TrendingProducts from './components/TrendingProducts';
import Testimonials from './components/Testimonials';
import WhyChooseUs from './components/WhyChooseUs';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProductDetails from './components/ProductDetails';
import CheckoutModal from './components/CheckoutModal';
import OrdersPage from './components/OrdersPage';
import AuthModal from './components/AuthModal';
import AdminDashboard from './components/AdminDashboard';
import BottomNavBar from './components/BottomNavBar';
import ChatWidget from './components/ChatWidget';
import { productsData, categoriesData } from './data/shoesData';
import { CheckIcon } from './components/Icons';
import { apiUrl } from './config/api';

export default function App() {
  // Determine initial view from URL path (/admin, /orders, /)
  const getInitialView = () => {
    if (typeof window === 'undefined') return 'home';
    const path = window.location.pathname.toLowerCase();
    if (path === '/admin' || path.startsWith('/admin/')) return 'admin';
    if (path === '/orders' || path.startsWith('/orders/')) {
      try {
        const savedUser = localStorage.getItem('solevibe_user');
        if (!savedUser) return 'home';
      } catch {
        return 'home';
      }
      return 'orders';
    }
    return 'home';
  };

  // Navigation / View state: 'home' | 'product-details' | 'orders' | 'admin'
  const [currentView, setCurrentView] = useState(getInitialView);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Pending post-login action: { type: 'checkout', items: [...] } | { type: 'orders' }
  const [pendingPostLoginAction, setPendingPostLoginAction] = useState(null);

  // Synchronized browser URL router
  const navigateTo = (view, product = null) => {
    setCurrentView(view);
    if (product) setSelectedProduct(product);

    let targetPath = '/';
    if (view === 'admin') targetPath = '/admin';
    else if (view === 'orders') targetPath = '/orders';
    else if (view === 'product-details' && product) targetPath = `/product/${product.id}`;

    if (window.location.pathname !== targetPath) {
      window.history.pushState({ view, productId: product?.id }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen to browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const route = getInitialView();
      setCurrentView(route);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Live Products and Categories (Synced from Backend with mock fallback)
  const [liveProducts, setLiveProducts] = useState(productsData);
  const [liveCategories, setLiveCategories] = useState(categoriesData);

  // Cart State
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('solevibe_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('solevibe_wishlist');
      return saved ? JSON.parse(saved) : ['p4', 'p7'];
    } catch {
      return ['p4', 'p7'];
    }
  });

  // User Authentication State
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('solevibe_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Modals & Drawers States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login'); // 'login' | 'signup'
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState([]);

  // Category & Search Filters
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Fetch live products and categories from backend
  const fetchStoreData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch(apiUrl('/api/products')),
        fetch(apiUrl('/api/categories'))
      ]);

      const prodData = await prodRes.json();
      if (prodData.success && prodData.products?.length) {
        setLiveProducts(prodData.products);
      }

      const catData = await catRes.json();
      if (catData.success && catData.categories?.length) {
        setLiveCategories(catData.categories);
      }
    } catch (err) {
      console.warn('Backend sync for products/categories failed, using local data:', err);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  // Persist Cart
  useEffect(() => {
    localStorage.setItem('solevibe_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Persist Wishlist
  useEffect(() => {
    localStorage.setItem('solevibe_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Toast Feedback
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2800);
  };

  // Open Individual Product Page
  const handleOpenProduct = (product) => {
    navigateTo('product-details', product);
  };

  // Add To Cart
  const handleAddToCart = (product) => {
    const chosenSize = product.selectedSize || product.sizes?.[1] || product.sizes?.[0] || 8;
    const itemQty = product.quantity || 1;

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.id === product.id && item.selectedSize === chosenSize
      );

      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex].quantity += itemQty;
        return updated;
      } else {
        return [...prevItems, { ...product, selectedSize: chosenSize, quantity: itemQty }];
      }
    });

    triggerToast(`Added ${product.name} (UK ${chosenSize}) to Cart! 🛒`);
  };

  // Direct Buy Now -> Check if logged in first!
  const handleDirectBuyNow = (product) => {
    const chosenSize = product.selectedSize || product.sizes?.[1] || product.sizes?.[0] || 8;
    const checkoutItem = {
      ...product,
      selectedSize: chosenSize,
      quantity: product.quantity || 1
    };

    if (!user) {
      setPendingPostLoginAction({ type: 'checkout', items: [checkoutItem] });
      setAuthInitialMode('login');
      setIsAuthOpen(true);
      triggerToast('Kripya pehle Login karein order place karne ke liye 🔒');
      return;
    }

    setCheckoutItems([checkoutItem]);
    setIsCheckoutOpen(true);
  };

  // Proceed to Checkout from Cart Drawer -> Check if logged in first!
  const handleProceedFromCart = (items) => {
    if (!items || !items.length) return;

    if (!user) {
      setPendingPostLoginAction({ type: 'checkout', items });
      setIsCartOpen(false);
      setAuthInitialMode('login');
      setIsAuthOpen(true);
      triggerToast('Kripya pehle Login karein order place karne ke liye 🔒');
      return;
    }

    setCheckoutItems(items);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Open Orders with Auth Guard
  const handleOpenOrdersProtected = () => {
    if (!user) {
      setPendingPostLoginAction({ type: 'orders' });
      setAuthInitialMode('login');
      setIsAuthOpen(true);
      triggerToast('Apne orders dekhne ke liye pehle Login karein 📦');
      return;
    }
    navigateTo('orders');
  };

  // Route guard: Redirect if user lands on /orders while not logged in
  useEffect(() => {
    if (currentView === 'orders' && !user) {
      navigateTo('home');
      setPendingPostLoginAction({ type: 'orders' });
      setAuthInitialMode('login');
      setIsAuthOpen(true);
      triggerToast('Apne orders dekhne ke liye pehle Login karein 📦');
    }
  }, [currentView, user]);

  // Order Placement Success Handler
  const handleOrderSuccess = (order) => {
    triggerToast(`Order #${order.id} placed! Status: Pending verification ⏳`);
    setCartItems([]);
    setTimeout(() => {
      navigateTo('orders');
    }, 1200);
  };

  // Update Item Quantity in Cart
  const handleUpdateQuantity = (productId, size, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(productId, size);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId && item.selectedSize === size
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  // Remove Item from Cart
  const handleRemoveItem = (productId, size) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.id === productId && item.selectedSize === size))
    );
  };

  // Clear Cart
  const handleClearCart = () => {
    setCartItems([]);
  };

  // Toggle Wishlist
  const handleToggleWishlist = (productId) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        triggerToast('Item removed from wishlist');
        return prev.filter((id) => id !== productId);
      } else {
        triggerToast('Item added to wishlist! ❤️');
        return [...prev, productId];
      }
    });
  };

  // Filter products by search query
  const displayedProducts = liveProducts.filter((product) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
  });

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // ========================================================
  // VIEW: ADMIN CONTROL PANEL (Route: /admin)
  // ========================================================
  if (currentView === 'admin') {
    return (
      <AdminDashboard
        currentUser={user}
        onBackToStore={() => {
          fetchStoreData();
          navigateTo('home');
        }}
      />
    );
  }

  // ========================================================
  // VIEW: CUSTOMER STOREFRONT
  // ========================================================
  return (
    <div className="ecommerce-app">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="floating-toast">
          <CheckIcon size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLogin={() => {
          setAuthInitialMode('login');
          setIsAuthOpen(true);
        }}
        onSelectCategory={(catId) => {
          setSelectedCategory(catId);
          navigateTo('home');
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        user={user}
        onGoHome={() => {
          navigateTo('home');
          setSelectedProduct(null);
        }}
        onOpenOrders={handleOpenOrdersProtected}
      />

      <main>
        {/* ======================================================== */}
        {/* VIEW 1: HOME CATALOG VIEW                                */}
        {/* ======================================================== */}
        {currentView === 'home' && (
          <>
            {/* 1. Hero Section / Main Banner */}
            <Banner
              onSelectCategory={(catId) => {
                setSelectedCategory(catId);
                const target = document.getElementById('trending-section');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* 2. Categories Card View (Dynamic from Backend, 220px height) */}
            <Categories
              categories={liveCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={(catId) => {
                setSelectedCategory(catId);
                const target = document.getElementById('trending-section');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* 3. Special Offers / Promotional Banner */}
            <PromoBanner onSelectCategory={setSelectedCategory} />

            {/* 4. Trending Products (Live synced from backend) */}
            <TrendingProducts
              products={displayedProducts}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onAddToCart={handleAddToCart}
              onBuyNow={handleDirectBuyNow}
              onQuickView={handleOpenProduct}
              onOpenProduct={handleOpenProduct}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
            />

            {/* 5. Customer Reviews / Testimonials */}
            <Testimonials />

            {/* 6. Why Choose Us / Services */}
            <WhyChooseUs />
          </>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: INDIVIDUAL PRODUCT DETAILS PAGE                  */}
        {/* ======================================================== */}
        {currentView === 'product-details' && selectedProduct && (
          <ProductDetails
            product={selectedProduct}
            onBack={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddToCart={handleAddToCart}
            onBuyNow={handleDirectBuyNow}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleOpenProduct}
          />
        )}

        {/* ======================================================== */}
        {/* VIEW 3: MY ORDERS PAGE (Dynamic Backend Sync)            */}
        {/* ======================================================== */}
        {currentView === 'orders' && (
          <OrdersPage
            currentUser={user}
            onBackToStore={() => {
              navigateTo('home');
            }}
            onSelectProduct={handleOpenProduct}
          />
        )}
      </main>

      {/* Footer (No Admin button for regular customers) */}
      <Footer
        onSelectCategory={(catId) => {
          setSelectedCategory(catId);
          navigateTo('home');
          const target = document.getElementById('trending-section');
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={handleProceedFromCart}
      />

      {/* Auth Modal: Sign In & Sign Up (Phone No, Name, Password, Confirm Password) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingPostLoginAction(null);
        }}
        initialMode={authInitialMode}
        currentUser={user}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          triggerToast(`Namaste, ${loggedInUser.name}! Welcome back 🎉`);

          // Resume pending user action if any!
          if (pendingPostLoginAction) {
            const action = pendingPostLoginAction;
            setPendingPostLoginAction(null);
            if (action.type === 'checkout') {
              setCheckoutItems(action.items);
              setTimeout(() => {
                setIsCheckoutOpen(true);
              }, 350);
            } else if (action.type === 'orders') {
              setTimeout(() => {
                navigateTo('orders');
              }, 350);
            }
          }
        }}
        onLogout={() => {
          setUser(null);
          try {
            localStorage.removeItem('solevibe_user');
          } catch {}
          triggerToast('Successfully logged out.');
          if (currentView === 'orders') {
            navigateTo('home');
          }
        }}
        onOpenOrders={handleOpenOrdersProtected}
      />

      {/* Checkout Modal: Address Form -> UPI QR Payment -> UTR Submission -> Pending Status */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={checkoutItems}
        currentUser={user}
        onOrderSuccess={handleOrderSuccess}
        onOpenOrders={() => {
          setIsCheckoutOpen(false);
          handleOpenOrdersProtected();
        }}
      />

      {/* Customer Floating AI Reply & Live Human Support Widget */}
      {currentView !== 'admin' && (
        <ChatWidget
          currentUser={user}
          onNavigateOrders={handleOpenOrdersProtected}
        />
      )}

      {/* Mobile Phone Sticky Bottom Navigation Bar (Home, Categories, Orders, Wishlist, Cart) */}
      <BottomNavBar
        currentView={currentView}
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        onGoHome={() => {
          navigateTo('home');
          setSelectedProduct(null);
        }}
        onOpenCategories={() => {
          if (currentView !== 'home') navigateTo('home');
          setTimeout(() => {
            const el = document.getElementById('trending-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
        onOpenOrders={handleOpenOrdersProtected}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => {
          if (currentView !== 'home') navigateTo('home');
          setTimeout(() => {
            const el = document.getElementById('trending-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
      />
    </div>
  );
}
