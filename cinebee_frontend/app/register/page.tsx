'use client';

import React, { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import Background from '../components/Background';
import { API_BASE } from '@/lib/api';

interface RegisterForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

type StrengthLevel = 0 | 1 | 2 | 3 | 4;

function getPasswordStrength(pw: string): StrengthLevel {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score as StrengthLevel;
}

interface StrengthMeterProps {
  password: string;
}

function StrengthMeter({ password }: StrengthMeterProps): React.ReactElement | null {
  const strength = getPasswordStrength(password);
  const labels: Record<StrengthLevel, string> = {
    0: '',
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };
  const colorClass =
    strength <= 1 ? 'weak' : strength <= 2 ? 'medium' : 'strong';

  if (!password) return null;

  return (
    <div>
      <div className="strength-bar">
        {([1, 2, 3, 4] as const).map((i) => (
          <div
            key={i}
            className={`strength-segment ${i <= strength ? colorClass : ''}`}
          />
        ))}
      </div>
      <p className="strength-label">{labels[strength]}</p>
    </div>
  );
}

export default function RegisterPage(): React.ReactElement {
  const [form, setForm] = useState<RegisterForm>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPw, setShowPw] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push(user.isAdmin ? '/admin' : '/');
    }
  }, [user, router]);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email';
    }
    if (!form.password) {
      e.password = 'Password is required';
    } else if (form.password.length < 8) {
      e.password = 'At least 8 characters';
    }
    if (!form.confirmPassword) {
      e.confirmPassword = 'Please confirm your password';
    } else if (form.password !== form.confirmPassword) {
      e.confirmPassword = 'Passwords do not match';
    }
    if (!form.terms) e.terms = 'You must accept the Terms & Conditions';
    return e;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrorMsg('');
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          username: form.email,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      setToast(true);
      setTimeout(() => {
        setToast(false);
        router.push('/login');
      }, 1600);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Background />

      <main className="page-container">
        {/* Logo */}
        <Link href="/" className="logo">
          <span className="logo-icon">🐝</span>
          <span className="logo-text">
            CINE<span>BEE</span>
          </span>
        </Link>

        <div className="auth-card">
          {/* Tab bar */}
          <div className="tab-bar" role="tablist">
            <Link
              href="/login"
              className="tab-btn"
              role="tab"
              aria-selected={false}
            >
              Sign In
            </Link>
            <span className="tab-btn active" role="tab" aria-selected={true}>
              Sign Up
            </span>
          </div>

          <h1 className="auth-headline">
            Join <span>CineBee</span>
          </h1>

          {errorMsg && (
            <div 
              className="field-error" 
              style={{ 
                marginBottom: '1.25rem', 
                fontSize: '0.85rem', 
                padding: '0.75rem 1rem', 
                backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                border: '1px solid rgba(239, 68, 68, 0.25)', 
                borderRadius: '8px',
                color: '#ff6b6b',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span>⚠</span> {errorMsg}
            </div>
          )}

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
              {errors.fullName && (
                <p className="field-error">⚠ {errors.fullName}</p>
              )}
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
              {errors.email && (
                <p className="field-error">⚠ {errors.email}</p>
              )}
            </div>

            {/* Password + Confirm side by side */}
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
                    onClick={() => setShowPw((p) => !p)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? '🙈' : '👁'}
                  </button>
                </div>
                {errors.password ? (
                  <p className="field-error">⚠ {errors.password}</p>
                ) : (
                  <StrengthMeter password={form.password} />
                )}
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
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={
                      showConfirm ? 'Hide password' : 'Show password'
                    }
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
                I agree to the <Link href="#">Terms & Conditions</Link> and{' '}
                <Link href="#">Privacy Policy</Link>
              </label>
            </div>
            {errors.terms && (
              <p className="field-error" style={{ marginTop: '0.4rem' }}>
                ⚠ {errors.terms}
              </p>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <div className="divider">or</div>

          <p className="nav-link">
            Already have an account? <Link href="/login">Sign in →</Link>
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
