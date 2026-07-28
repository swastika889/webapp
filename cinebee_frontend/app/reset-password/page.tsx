'use client';

import React, { Suspense, useState, FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Background from '../components/Background';
import { API_BASE } from '@/lib/api';

function ResetPasswordInner(): React.ReactElement {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPw, setShowPw] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [done, setDone] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      setDone(true);
      setTimeout(() => router.push('/login'), 2000);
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
            Reset <span>Password</span>
          </h1>

          {!token ? (
            <p style={{ color: '#ff6b6b', fontSize: '0.9rem' }}>
              This reset link is missing its token. Please use the link from your email, or{' '}
              <Link href="/forgot-password">request a new one</Link>.
            </p>
          ) : done ? (
            <p style={{ color: '#e5eaf3', fontSize: '0.9rem' }}>
              ✓ Your password has been reset. Redirecting you to sign in…
            </p>
          ) : (
            <>
              <p style={{ color: '#9fb3c8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Choose a new password for your account.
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
                  <label htmlFor="password">New Password</label>
                  <div className="password-wrapper">
                    <input
                      id="password"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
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
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    id="confirmPassword"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError('');
                    }}
                  />
                </div>

                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : 'Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default function ResetPasswordPage(): React.ReactElement {
  return (
    <Suspense fallback={null}>
      <ResetPasswordInner />
    </Suspense>
  );
}
