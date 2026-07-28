'use client';

import React, { useState, FormEvent } from 'react';
import Link from 'next/link';
import Background from '../components/Background';
import { API_BASE } from '@/lib/api';

export default function ForgotPasswordPage(): React.ReactElement {
  const [email, setEmail] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [sent, setSent] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong');
      }
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Background />
      <main className="page-container">
        <Link href="/" className="logo">
          <span className="logo-icon">🐝</span>
          <span className="logo-text">
            CINE<span>BEE</span>
          </span>
        </Link>

        <div className="auth-card">
          <h1 className="auth-headline">
            Forgot <span>Password</span>
          </h1>

          {sent ? (
            <>
              <p style={{ color: '#e5eaf3', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                If an account exists for <strong>{email}</strong>, we&apos;ve sent a link to reset your password.
                Check your inbox (and spam folder) — the link expires in 1 hour.
              </p>
              <p className="nav-link">
                <Link href="/login">← Back to Sign In</Link>
              </p>
            </>
          ) : (
            <>
              <p style={{ color: '#9fb3c8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Enter the email associated with your account and we&apos;ll send you a link to reset your password.
              </p>

              {error && (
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
                    gap: '0.5rem',
                  }}
                >
                  <span>⚠</span> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : 'Send Reset Link'}
                </button>
              </form>

              <div className="divider">or</div>
              <p className="nav-link">
                <Link href="/login">← Back to Sign In</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </>
  );
}
