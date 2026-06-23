'use client';

import React, { useState, FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Background from '../components/Background';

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

export default function ChangePasswordPage(): React.ReactElement {
  const { token, logout } = useAuth();
  
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPw, setShowPw] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string; submit?: string }>({});
  const [toast, setToast] = useState<boolean>(false);

  const validate = (): typeof errors => {
    const e: typeof errors = {};
    if (!password) {
      e.password = 'Password is required';
    } else if (password.length < 8) {
      e.password = 'At least 8 characters';
    }
    
    if (!confirmPassword) {
      e.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      e.confirmPassword = 'Passwords do not match';
    }
    return e;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setErrors({});
    
    try {
      const formData = new FormData();
      formData.append('password', password);

      const res = await fetch('/api/v1/auth/update', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password');
      }

      setToast(true);
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => setToast(false), 3000);
    } catch (err: any) {
      setErrors({ submit: err.message || 'Something went wrong. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <Background />
      
      {/* CSS overrides for styling hover state and menus */}
      <style>{`
        .nav-link {
          color: #9fb3c8;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          transition: color 0.2s;
        }
        .nav-link:hover {
          color: #ffffff !important;
        }
        .logout-link {
          color: #ff6b6b;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          padding: 0;
          transition: filter 0.2s;
        }
        .logout-link:hover {
          filter: brightness(1.2);
        }
      `}</style>

      {/* Navbar */}
      <header className="profile-nav" style={styles.navbar}>
        <div className="nav-container" style={styles.navContainer}>
          <Link href="/profile" className="logo" style={{ textDecoration: 'none', margin: 0 }}>
            <span className="logo-icon">🐝</span>
            <span className="logo-text">
              CINE<span>BEE</span>
            </span>
          </Link>
          <div style={styles.navActions}>
            <Link href="/profile" className="nav-link">Profile</Link>
            <Link href="/change-password" className="nav-link" style={styles.navLinkActive}>Change Password</Link>
            <button onClick={logout} className="logout-link">Logout ➜</button>
          </div>
        </div>
      </header>

      <main className="page-container" style={{ paddingTop: '8rem', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="auth-card" style={{ maxWidth: '520px', width: '100%', margin: '0 auto' }}>
          
          <h1 className="auth-headline" style={{ marginBottom: '0.5rem' }}>
            Change <span>Password</span>
          </h1>
          <p style={{ color: '#9fb3c8', fontSize: '0.85rem', marginBottom: '2rem', textAlign: 'center' }}>
            Enter your new password below. Ensure it is strong and secure.
          </p>

          {errors.submit && (
            <div 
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
              <span>⚠</span> {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* New Password */}
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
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
                <StrengthMeter password={password} />
              )}
            </div>

            {/* Confirm New Password */}
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <div className="password-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  className={errors.confirmPassword ? 'error' : ''}
                />
                <button
                  type="button"
                  className="toggle-pw"
                  onClick={() => setShowConfirm((p) => !p)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? '🙈' : '👁'}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="field-error">⚠ {errors.confirmPassword}</p>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? <span className="spinner" /> : 'Update Password'}
            </button>
          </form>

        </div>
      </main>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        ✓ Password changed successfully!
      </div>
    </ProtectedRoute>
  );
}

const styles = {
  navbar: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 100,
    background: 'rgba(10, 13, 31, 0.4)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  navContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '1.25rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
  },
  navLinkActive: {
    color: '#f0b429',
  },
};
