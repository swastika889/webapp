'use client';

import React, { useState, useEffect, useRef, ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Background from '../components/Background';
import { API_BASE, resolveMediaUrl } from '@/lib/api';

export default function ProfilePage(): React.ReactElement {
  const { user, token, logout, refreshUser } = useAuth();
  
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; submit?: string }>({});
  const [toast, setToast] = useState<boolean>(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
      setAvatarPreview(user.avatar ? resolveMediaUrl(`/uploads/${user.avatar}`) : null);
    }
  }, [user]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({ ...prev, submit: 'Only image files are allowed!' }));
        return;
      }
      setAvatarFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setErrors((prev) => ({ ...prev, submit: '' }));
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validation
    const errs: typeof errors = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required';
    if (!email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Enter a valid email';
    }
    
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setErrors({});
    
    try {
      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('email', email);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const res = await fetch(`${API_BASE}/api/v1/auth/update`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }

      await refreshUser();
      setToast(true);
      setTimeout(() => setToast(false), 3000);
    } catch (err: any) {
      setErrors({ submit: err.message || 'Something went wrong. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Get initials for profile placeholder
  const getInitials = () => {
    if (!fullName) return 'U';
    return fullName
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <ProtectedRoute>
      <Background />
      
      {/* CSS overrides for premium effects */}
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
        .avatar-hover-container:hover .avatar-overlay {
          opacity: 1 !important;
        }
        .avatar-hover-container:hover {
          transform: scale(1.03);
          border-color: #f0b429 !important;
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
            <Link href="/profile" className="nav-icon-btn" title="Profile" style={{ color: '#f0b429', borderColor: '#f0b429', boxShadow: '0 0 10px rgba(240, 180, 41, 0.3)' }}>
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
            <Link href="/profile" className="settings-subtab-link active">
              Profile Details
            </Link>
            <Link href="/change-password" className="settings-subtab-link">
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
            {/* Avatar Uploader */}
            <div style={styles.avatarSection}>
              <div 
                onClick={handleAvatarClick} 
                className="avatar-hover-container"
                style={styles.avatarContainer}
                title="Click to change avatar"
              >
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" style={styles.avatarImage} />
                ) : (
                  <div style={styles.avatarPlaceholder}>{getInitials()}</div>
                )}
                <div className="avatar-overlay" style={styles.avatarOverlay}>
                  <span style={{ fontSize: '1.5rem' }}>📷</span>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                style={{ display: 'none' }} 
              />
              <p style={{ color: '#9fb3c8', fontSize: '0.75rem', marginTop: '0.75rem' }}>
                Click above to upload a new profile image
              </p>
            </div>

            {/* Full Name */}
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Your Full Name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                className={errors.fullName ? 'error' : ''}
              />
              {errors.fullName && (
                <p className="field-error">⚠ {errors.fullName}</p>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && (
                <p className="field-error">⚠ {errors.email}</p>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? <span className="spinner" /> : 'Save Changes'}
            </button>
          </form>

        </div>
      </main>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        ✓ Profile updated successfully!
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
  avatarSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    marginBottom: '2rem',
  },
  avatarContainer: {
    position: 'relative' as const,
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    overflow: 'hidden',
    cursor: 'pointer',
    border: '3px solid rgba(240, 180, 41, 0.2)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, #f0b429 0%, #d39e24 100%)',
    color: '#0a0d1f',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '2rem',
  },
  avatarOverlay: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
    transition: 'opacity 0.2s ease',
  },
};
