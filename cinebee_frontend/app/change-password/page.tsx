'use client';

import React, { useState, FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Background from '../components/Background';
import { API_BASE } from '@/lib/api';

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
  const { token, logout, user } = useAuth();
  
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

      const res = await fetch(`${API_BASE}/api/v1/auth/update`, {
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
        .logo-box {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
        }
        .logo-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f0b429;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
        }
        .nav-icons-container {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .nav-icon-btn {
          background: none;
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          color: #ffffff;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
        }
        .nav-icon-btn:hover {
          color: #f0b429;
          border-color: #f0b429;
          transform: translateY(-2px);
          box-shadow: 0 0 10px rgba(240, 180, 41, 0.3);
        }
        .settings-subtabs {
          display: flex;
          gap: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          margin-bottom: 2rem;
          padding-bottom: 0.75rem;
        }
        .settings-subtab-link {
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          transition: color 0.2s;
          padding-bottom: 0.75rem;
          position: relative;
        }
        .settings-subtab-link.active {
          color: #f0b429;
          font-weight: 600;
        }
        .settings-subtab-link.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          height: 2px;
          background: #f0b429;
        }
        .settings-subtab-link:not(.active) {
          color: #9fb3c8;
        }
        .settings-subtab-link:not(.active):hover {
          color: #ffffff;
        }
      `}</style>

      {/* Navbar */}
      <header className="header-nav" style={styles.navbar}>
        <div className="header-container" style={styles.navContainer}>
          <Link href="/" className="logo-box">
            <div className="logo-circle">🐝</div>
            <span className="logo-text" style={{ margin: 0 }}>
              CINE<span>BEE</span>
            </span>
          </Link>
          <div className="nav-icons-container">
            <Link href="/" className="nav-icon-btn" title="Home">
              🏠
            </Link>
            <Link href="/profile" className="nav-icon-btn" title="Profile" style={{ color: '#ffffff', borderColor: 'rgba(255, 255, 255, 0.15)' }}>
              👤
            </Link>
            {user?.isAdmin && (
              <Link href="/admin" className="nav-icon-btn" title="Admin Dashboard">
                🛠️
              </Link>
            )}
            <button onClick={logout} className="nav-icon-btn" title="Logout">
              🚪
            </button>
          </div>
        </div>
      </header>

      <main className="page-container" style={{ paddingTop: '8rem', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="auth-card" style={{ maxWidth: '520px', width: '100%', margin: '0 auto' }}>
          
          <h1 className="auth-headline" style={{ marginBottom: '1.5rem' }}>
            Account <span>Settings</span>
          </h1>

          {/* Sub-tab navigation */}
          <div className="settings-subtabs">
            <Link href="/profile" className="settings-subtab-link">
              Profile Details
            </Link>
            <Link href="/change-password" className="settings-subtab-link active">
              Change Password
            </Link>
            <Link href="/my-tickets" className="settings-subtab-link">
              Ticket History
            </Link>
          </div>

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
