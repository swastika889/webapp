'use client';

import { useState } from 'react';
import Link from 'next/link';
import Background from '../components/Background';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'At least 6 characters';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setLoading(false);
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  };

  return (
    <>
      <Background />

      <main className="page-container">
        {/* Logo */}
        <Link href="/" className="logo">
          <span className="logo-icon">🐝</span>
          <span className="logo-text">CINE<span>BEE</span></span>
        </Link>

        <div className="auth-card">
          {/* Tab bar */}
          <div className="tab-bar" role="tablist">
            <span className="tab-btn active" role="tab" aria-selected="true">
              Sign In
            </span>
            <Link href="/register" className="tab-btn" role="tab" aria-selected="false">
              Sign Up
            </Link>
          </div>

          <h1 className="auth-headline">
            Welcome <span>Back</span>
          </h1>

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && (
                <p className="field-error">⚠ {errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className={errors.password ? 'error' : ''}
                />
                <button
                  type="button"
                  className="toggle-pw"
                  onClick={() => setShowPw(p => !p)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
              {errors.password && (
                <p className="field-error">⚠ {errors.password}</p>
              )}
              <Link href="#" className="forgot-link">Forgot password?</Link>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? <span className="spinner" />
                : 'Sign In'
              }
            </button>
          </form>

          <div className="divider">or</div>

          <p className="nav-link">
            Don't have an account?{' '}
            <Link href="/register">Create one →</Link>
          </p>
        </div>
      </main>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        ✓ Signed in successfully!
      </div>
    </>
  );
}
