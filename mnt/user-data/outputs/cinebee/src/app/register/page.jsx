'use client';

import { useState } from 'react';
import Link from 'next/link';
import Background from '../components/Background';

function getPasswordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function StrengthMeter({ password }) {
  const strength = getPasswordStrength(password);
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colorClass = strength <= 1 ? 'weak' : strength <= 2 ? 'medium' : 'strong';

  if (!password) return null;

  return (
    <div>
      <div className="strength-bar">
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className={`strength-segment ${i <= strength ? colorClass : ''}`}
          />
        ))}
      </div>
      <p className="strength-label">{labels[strength] || ''}</p>
    </div>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'At least 8 characters';
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.terms) e.terms = 'You must accept the Terms & Conditions';
    return e;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1600));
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
            <Link href="/login" className="tab-btn" role="tab" aria-selected="false">
              Sign In
            </Link>
            <span className="tab-btn active" role="tab" aria-selected="true">
              Sign Up
            </span>
          </div>

          <h1 className="auth-headline">
            Join <span>CineBee</span>
          </h1>

          <form onSubmit={handleSubmit} noValidate>
            {/* Full Name */}
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                value={form.fullName}
                onChange={handleChange}
                className={errors.fullName ? 'error' : ''}
              />
              {errors.fullName && <p className="field-error">⚠ {errors.fullName}</p>}
            </div>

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
              {errors.email && <p className="field-error">⚠ {errors.email}</p>}
            </div>

            {/* Password + Confirm (side by side on desktop) */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="password-wrapper">
                  <input
                    id="password"
                    name="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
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
                {errors.password
                  ? <p className="field-error">⚠ {errors.password}</p>
                  : <StrengthMeter password={form.password} />
                }
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="password-wrapper">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className={errors.confirmPassword ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="toggle-pw"
                    onClick={() => setShowConfirm(p => !p)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? '🙈' : '👁'}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="field-error">⚠ {errors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Terms */}
            <div className="checkbox-row">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                checked={form.terms}
                onChange={handleChange}
              />
              <label htmlFor="terms">
                I agree to the{' '}
                <Link href="#">Terms & Conditions</Link>{' '}
                and{' '}
                <Link href="#">Privacy Policy</Link>
              </label>
            </div>
            {errors.terms && <p className="field-error" style={{ marginTop: '0.4rem' }}>⚠ {errors.terms}</p>}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <div className="divider">or</div>

          <p className="nav-link">
            Already have an account?{' '}
            <Link href="/login">Sign in →</Link>
          </p>
        </div>
      </main>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        🎬 Account created! Welcome to CineBee
      </div>
    </>
  );
}
