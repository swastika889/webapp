'use client';

import React, { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import Background from '../components/Background';
import { API_BASE } from '@/lib/api';

interface LoginForm {
  email: string;
  password: string;
}

interface FormErrors {
  email?: string;
  password?: string;
}

export default function LoginPage(): React.ReactElement {
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPw, setShowPw] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const { login, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push(user.isAdmin ? '/admin' : '/');
    }
  }, [user, router]);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email';
    }
    if (!form.password) {
      e.password = 'Password is required';
    } else if (form.password.length < 6) {
      e.password = 'At least 6 characters';
    }
    return e;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }
      setToast(true);
      setTimeout(async () => {
        setToast(false);
        await login(data.token);
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please try again.');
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
            <span className="tab-btn active" role="tab" aria-selected={true}>
              Sign In
            </span>
            <Link
              href="/register"
              className="tab-btn"
              role="tab"
              aria-selected={false}
            >
              Sign Up
            </Link>
          </div>

          <h1 className="auth-headline">
            Welcome <span>Back</span>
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
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
              {errors.password && (
                <p className="field-error">⚠ {errors.password}</p>
              )}
              <Link href="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Sign In'}
            </button>
          </form>

          <div className="divider">or</div>

          <p className="nav-link">
            Don&apos;t have an account?{' '}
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
