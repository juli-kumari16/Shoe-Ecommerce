import React, { useState } from 'react';
import './Login.css';
import { apiUrl } from '../config/api';

export default function Login({ onClose, onLoginSuccess, currentUser, onLogout }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(currentUser || null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Kripya email aur password dono bharein.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUser(data.user);
        if (onLoginSuccess) {
          onLoginSuccess(data.user);
        }
        if (rememberMe) {
          localStorage.setItem('solevibe_user', JSON.stringify(data.user));
        }
      } else {
        setError(data.message || 'Login fail ho gaya. Kripya check karein.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Backend server se connect nahi ho paya. Check karein backend chal raha hai ya nahi.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setEmail('');
    setPassword('');
    localStorage.removeItem('solevibe_user');
    if (onLogout) {
      onLogout();
    }
  };

  const fillDemoCredentials = () => {
    setEmail('test@example.com');
    setPassword('password123');
    setError('');
  };

  // Logged-in Dashboard View
  if (user) {
    return (
      <div className="login-wrapper modal-mode">
        <div className="login-card success-card">
          {onClose && (
            <button className="login-modal-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          )}
          <div className="success-icon">✓</div>
          <h2>Login Successful! 🎉</h2>
          <p className="welcome-text">Swagat hai, <strong>{user.name}</strong>!</p>
          
          <div className="user-details-box">
            <div className="detail-row">
              <span className="label">Name:</span>
              <span className="value">{user.name}</span>
            </div>
            <div className="detail-row">
              <span className="label">Email:</span>
              <span className="value">{user.email}</span>
            </div>
            <div className="detail-row">
              <span className="label">Membership:</span>
              <span className="badge-active">VIP Sneakerhead</span>
            </div>
          </div>

          <div className="logged-actions-row">
            <button onClick={handleLogout} className="btn-logout">
              Log Out Karein
            </button>
            {onClose && (
              <button onClick={onClose} className="btn-continue-store">
                Continue Shopping
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-wrapper modal-mode">
      <div className="login-card">
        {onClose && (
          <button className="login-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        )}

        <div className="card-header">
          <div className="logo-badge">🔐</div>
          <h2>Welcome to SOLEVIBE</h2>
          <p>Sign in to track orders, access VIP drops & wishlist</p>
        </div>

        {error && (
          <div className="alert-box error-alert">
            <span className="alert-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <span className="field-icon">✉️</span>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <span className="field-icon">🔒</span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '🙈'}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>
            <a href="#forgot" className="forgot-link" onClick={(e) => e.preventDefault()}>
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? (
              <span className="spinner-text">
                <span className="spinner"></span> Signing in...
              </span>
            ) : (
              'Sign In to Account'
            )}
          </button>
        </form>

        {/* Demo Credentials Quick Fill */}
        <div className="demo-credentials-box">
          <p>
            💡 <strong>Demo Credentials:</strong>
          </p>
          <code>test@example.com / password123</code>
          <button type="button" onClick={fillDemoCredentials} className="btn-auto-fill">
            Auto-fill Karein
          </button>
        </div>

        {/* Footer */}
        <div className="card-footer">
          <p>
            Account nahi hai?{' '}
            <a href="#signup" onClick={(e) => e.preventDefault()} className="signup-link">
              Sign Up karein
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
