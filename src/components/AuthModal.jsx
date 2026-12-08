import React, { useState } from 'react';
import './AuthModal.css';
import { apiUrl } from '../config/api';

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  currentUser,
  onLogout,
  initialMode = 'login',
  onOpenOrders
}) {
  const [mode, setMode] = useState(initialMode); // 'login' or 'signup'
  
  // Login Form States
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up Form States
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  // Handle Login Submit (Phone No + Password)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanPhone = loginPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setError('Kripya 10-digit valid phone number darj karein.');
      return;
    }

    if (!loginPassword || loginPassword.length < 6) {
      setError('Password kam se kam 6 characters ka hona chahiye.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, password: loginPassword })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMsg(data.message || 'Login successful!');
        const userData = data.user || { name: 'Sneakerhead', phone: cleanPhone };
        if (rememberMe) {
          localStorage.setItem('solevibe_user', JSON.stringify(userData));
        }
        if (onLoginSuccess) {
          onLoginSuccess(userData);
        }
        setTimeout(() => {
          if (onClose) onClose();
        }, 800);
      } else {
        // Fallback demo login if backend is unreachable or user wants flexible demo
        handleClientFallbackLogin(cleanPhone, loginPassword);
      }
    } catch (err) {
      console.warn('Backend connection issue, falling back to local auth:', err);
      handleClientFallbackLogin(cleanPhone, loginPassword);
    } finally {
      setLoading(false);
    }
  };

  // Local fallback login
  const handleClientFallbackLogin = (phone, password) => {
    // Check locally saved users
    let savedUsers = [];
    try {
      savedUsers = JSON.parse(localStorage.getItem('solevibe_registered_users') || '[]');
    } catch {
      savedUsers = [];
    }

    const matched = savedUsers.find((u) => u.phone === phone);
    if (matched) {
      if (matched.password !== password) {
        setError('Password galat hai! Kripya sahi password dalein.');
        return;
      }
      loginUserSuccess({ name: matched.name, phone: matched.phone });
      return;
    }

    // Default demo credential
    if (phone === '9876543210' && password === 'password123') {
      loginUserSuccess({ name: 'Jahid', phone: '9876543210' });
      return;
    }

    if (password.length >= 6) {
      loginUserSuccess({ name: 'User ' + phone.slice(-4), phone: phone });
    } else {
      setError('User nahi mila ya password galat hai! Agar naye hain to Sign Up karein.');
    }
  };

  // Handle Sign Up Submit (User Name, Phone No, Password, Confirm Password)
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!signupName.trim()) {
      setError('Kripya apna User Name / Full Name darj karein.');
      return;
    }

    const cleanPhone = signupPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setError('Kripya 10-digit valid phone number darj karein.');
      return;
    }

    if (!signupPassword || signupPassword.length < 6) {
      setError('Password kam se kam 6 characters ka hona chahiye.');
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError('Password aur Confirm Password match nahi kar rahe hain!');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupName.trim(),
          phone: cleanPhone,
          password: signupPassword,
          confirmPassword: signupConfirmPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMsg(data.message || 'Account safalta-purvak ban gaya!');
        const newUser = data.user || { name: signupName.trim(), phone: cleanPhone };
        saveLocalUser({ name: signupName.trim(), phone: cleanPhone, password: signupPassword });
        loginUserSuccess(newUser);
      } else {
        setError(data.message || 'Registration fail ho gaya.');
      }
    } catch (err) {
      console.warn('Backend connection issue, saving locally:', err);
      // Save locally
      saveLocalUser({ name: signupName.trim(), phone: cleanPhone, password: signupPassword });
      loginUserSuccess({ name: signupName.trim(), phone: cleanPhone });
    } finally {
      setLoading(false);
    }
  };

  const saveLocalUser = (userObj) => {
    try {
      const list = JSON.parse(localStorage.getItem('solevibe_registered_users') || '[]');
      list.push(userObj);
      localStorage.setItem('solevibe_registered_users', JSON.stringify(list));
    } catch (e) {
      console.error(e);
    }
  };

  const loginUserSuccess = (userData) => {
    setSuccessMsg(`Welcome to SOLEVIBE, ${userData.name}! 🎉`);
    localStorage.setItem('solevibe_user', JSON.stringify(userData));
    if (onLoginSuccess) {
      onLoginSuccess(userData);
    }
    setTimeout(() => {
      if (onClose) onClose();
    }, 900);
  };

  // Quick fill demo login
  const fillDemoLogin = () => {
    setLoginPhone('9876543210');
    setLoginPassword('password123');
    setError('');
  };

  // Logged-in Profile View
  if (currentUser) {
    return (
      <div className="auth-overlay" onClick={onClose}>
        <div className="auth-modal-card logged-card" onClick={(e) => e.stopPropagation()}>
          <button className="auth-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>

          <div className="logged-header">
            <div className="user-avatar-circle">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <h2>Namaste, {currentUser.name}!</h2>
            <p className="user-phone-tag">📱 +91 {currentUser.phone || '9876543210'}</p>
            <span className="member-badge">⭐ VIP Sneakerhead Member</span>
          </div>

          <div className="logged-menu-list">
            <button
              className="logged-menu-item"
              onClick={() => {
                if (onOpenOrders) onOpenOrders();
                if (onClose) onClose();
              }}
            >
              <span className="menu-ico">📦</span>
              <div className="menu-txt">
                <strong>My Orders</strong>
                <span>Track current and past shoe orders</span>
              </div>
              <span className="menu-arrow">→</span>
            </button>

            <button className="logged-menu-item" onClick={onClose}>
              <span className="menu-ico">👟</span>
              <div className="menu-txt">
                <strong>Explore Drops</strong>
                <span>Browse latest trending sneakers</span>
              </div>
              <span className="menu-arrow">→</span>
            </button>
          </div>

          <div className="logged-actions">
            <button
              className="btn-auth-logout"
              onClick={() => {
                if (onLogout) onLogout();
                if (onClose) onClose();
              }}
            >
              Log Out Karein
            </button>
            <button className="btn-auth-continue" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="auth-close-btn" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {/* Modal Top Branding */}
        <div className="auth-header-brand">
          <div className="brand-logo-badge">
            <span>👟</span>
          </div>
          <h2 className="auth-brand-name">
            SOLE<span className="text-red">VIBE</span>
          </h2>
          <p className="auth-sub-msg">
            {mode === 'login'
              ? 'Sign in with your Phone Number to access your bag & orders'
              : 'Join SOLEVIBE — Get exclusive kicks, early drop access & fast checkout'}
          </p>
        </div>

        {/* Toggle Mode Switcher (Login vs Sign Up) */}
        <div className="auth-toggle-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active-tab' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
          >
            Sign In (Login)
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'signup' ? 'active-tab' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
              setSuccessMsg('');
            }}
          >
            Create Account (Sign Up)
          </button>
        </div>

        {/* Error / Success Feedback Alerts */}
        {error && (
          <div className="auth-alert error-alert">
            <span className="alert-ico">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="auth-alert success-alert">
            <span className="alert-ico">✓</span>
            <span>{successMsg}</span>
          </div>
        )}

        {/* ======================================= */}
        {/* 1. LOGIN FORM (Phone Number + Password) */}
        {/* ======================================= */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="auth-form">
            {/* Phone Number Field */}
            <div className="auth-input-group">
              <label htmlFor="loginPhone">Phone Number</label>
              <div className="phone-input-wrap">
                <span className="country-prefix">+91</span>
                <input
                  id="loginPhone"
                  type="tel"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile no."
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="auth-input-group">
              <label htmlFor="loginPassword">Password</label>
              <div className="field-with-btn">
                <input
                  id="loginPassword"
                  type={showLoginPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="eye-toggle-btn"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showLoginPassword ? '👁️' : '🙈'}
                </button>
              </div>
            </div>

            {/* Remember Me & Help */}
            <div className="auth-options-row">
              <label className="auth-remember-lbl">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="forgot-link-btn"
                onClick={fillDemoLogin}
                title="Fill demo phone and password"
              >
                Auto-fill Demo Credentials
              </button>
            </div>

            {/* Submit Button */}
            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? (
                <span className="btn-loader">
                  <span className="spinner-dot"></span> Logging in...
                </span>
              ) : (
                'Sign In with Phone Number 🔐'
              )}
            </button>

            {/* Demo Helper Box */}
            <div className="auth-demo-hint">
              <span>💡 Quick Demo Login:</span>
              <code>Phone: 9876543210 &bull; Pass: password123</code>
              <button type="button" onClick={fillDemoLogin} className="demo-click-fill">
                Click to Fill
              </button>
            </div>

            {/* Switch Footer */}
            <p className="auth-switch-text">
              Naye user hain?{' '}
              <button
                type="button"
                className="link-switch"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
              >
                Yahan se Sign Up karein →
              </button>
            </p>
          </form>
        ) : (
          /* ========================================================================= */
          /* 2. SIGN UP FORM (User Name, Phone No, Password, Confirm Password)         */
          /* ========================================================================= */
          <form onSubmit={handleSignupSubmit} className="auth-form">
            {/* User Name */}
            <div className="auth-input-group">
              <label htmlFor="signupName">User Name / Full Name</label>
              <input
                id="signupName"
                type="text"
                placeholder="e.g. Jahid Khan"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                required
              />
            </div>

            {/* Phone Number */}
            <div className="auth-input-group">
              <label htmlFor="signupPhone">Phone Number</label>
              <div className="phone-input-wrap">
                <span className="country-prefix">+91</span>
                <input
                  id="signupPhone"
                  type="tel"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile no."
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="auth-input-group">
              <label htmlFor="signupPassword">Password (Min. 6 Characters)</label>
              <div className="field-with-btn">
                <input
                  id="signupPassword"
                  type={showSignupPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="eye-toggle-btn"
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                  aria-label="Toggle password"
                >
                  {showSignupPassword ? '👁️' : '🙈'}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="auth-input-group">
              <label htmlFor="signupConfirm">Confirm Password</label>
              <input
                id="signupConfirm"
                type={showSignupPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={signupConfirmPassword}
                onChange={(e) => setSignupConfirmPassword(e.target.value)}
                required
              />
            </div>

            {/* Submit Button */}
            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? (
                <span className="btn-loader">
                  <span className="spinner-dot"></span> Creating Account...
                </span>
              ) : (
                'Create SOLEVIBE Account 🚀'
              )}
            </button>

            {/* Switch Footer */}
            <p className="auth-switch-text">
              Pehle se account hai?{' '}
              <button
                type="button"
                className="link-switch"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign In karein →
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
