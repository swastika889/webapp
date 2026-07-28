'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Background from '../components/Background';
import Ticket from '../components/Ticket';
import { API_BASE, resolveMediaUrl } from '@/lib/api';

interface BookingHistoryItem {
  _id: string;
  audi: string;
  date: string;
  showtime: string;
  seats: string[];
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed';
  createdAt: string;
  movie: { _id: string; title: string; poster: string } | null;
}

function statusBadge(booking: BookingHistoryItem): { label: string; color: string } {
  if (booking.status === 'cancelled') {
    return { label: 'Cancelled', color: '#ff6b6b' };
  }
  if (booking.paymentStatus === 'paid') {
    return { label: 'Confirmed', color: '#51cf66' };
  }
  if (booking.paymentStatus === 'pending') {
    return { label: 'Payment Pending', color: '#f0b429' };
  }
  return { label: 'Unpaid', color: '#9fb3c8' };
}

export default function MyTicketsPage(): React.ReactElement {
  const { token, user, logout } = useAuth();
  const [bookings, setBookings] = useState<BookingHistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/api/v1/bookings`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load ticket history');
        return res.json();
      })
      .then((data) => setBookings(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || 'Failed to load ticket history'))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <ProtectedRoute>
      <Background />

      <style>{`
        .logo-box { display: flex; align-items: center; gap: 0.5rem; text-decoration: none; }
        .logo-circle { width: 32px; height: 32px; border-radius: 50%; background: #f0b429; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; }
        .nav-icons-container { display: flex; align-items: center; gap: 1.5rem; }
        .nav-icon-btn {
          background: none; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 50%;
          width: 36px; height: 36px; color: #ffffff; font-size: 1rem; cursor: pointer;
          transition: all 0.2s ease; display: flex; align-items: center; justify-content: center;
          text-decoration: none;
        }
        .nav-icon-btn:hover { color: #f0b429; border-color: #f0b429; transform: translateY(-2px); box-shadow: 0 0 10px rgba(240, 180, 41, 0.3); }
        .settings-subtabs { display: flex; gap: 1.5rem; border-bottom: 1px solid rgba(255, 255, 255, 0.08); margin-bottom: 2rem; padding-bottom: 0.75rem; }
        .settings-subtab-link { text-decoration: none; font-size: 0.9rem; font-weight: 500; transition: color 0.2s; padding-bottom: 0.75rem; position: relative; }
        .settings-subtab-link.active { color: #f0b429; font-weight: 600; }
        .settings-subtab-link.active::after { content: ''; position: absolute; bottom: -1px; left: 0; width: 100%; height: 2px; background: #f0b429; }
        .settings-subtab-link:not(.active) { color: #9fb3c8; }
        .settings-subtab-link:not(.active):hover { color: #ffffff; }
        .ticket-history-item { margin-bottom: 1.75rem; }
        .ticket-status-badge {
          display: inline-block; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.5px;
          text-transform: uppercase; margin-bottom: 0.6rem; padding: 0.2rem 0.65rem; border-radius: 20px;
        }
      `}</style>

      <header className="header-nav" style={styles.navbar}>
        <div className="header-container" style={styles.navContainer}>
          <Link href="/" className="logo-box">
            <div className="logo-circle">🐝</div>
            <span className="logo-text" style={{ margin: 0 }}>
              CINE<span>BEE</span>
            </span>
          </Link>
          <div className="nav-icons-container">
            <Link href="/" className="nav-icon-btn" title="Home">🏠</Link>
            <Link href="/profile" className="nav-icon-btn" title="Profile">👤</Link>
            {user?.isAdmin && (
              <Link href="/admin" className="nav-icon-btn" title="Admin Dashboard">🛠️</Link>
            )}
            <button onClick={logout} className="nav-icon-btn" title="Logout">🚪</button>
          </div>
        </div>
      </header>

      <main className="page-container" style={{ paddingTop: '8rem', minHeight: '100vh' }}>
        <div style={{ maxWidth: '620px', width: '100%', margin: '0 auto' }}>
          <div className="auth-card" style={{ marginBottom: bookings.length ? '0' : undefined }}>
            <h1 className="auth-headline" style={{ marginBottom: '1.5rem' }}>
              Ticket <span>History</span>
            </h1>

            <div className="settings-subtabs">
              <Link href="/profile" className="settings-subtab-link">Profile Details</Link>
              <Link href="/change-password" className="settings-subtab-link">Change Password</Link>
              <Link href="/my-tickets" className="settings-subtab-link active">Ticket History</Link>
            </div>

            {loading && <p style={{ color: '#9fb3c8', fontSize: '0.9rem' }}>Loading your tickets…</p>}
            {error && <p style={{ color: '#ff6b6b', fontSize: '0.9rem' }}>⚠ {error}</p>}
            {!loading && !error && bookings.length === 0 && (
              <p style={{ color: '#9fb3c8', fontSize: '0.9rem' }}>
                You haven&apos;t booked any tickets yet. <Link href="/">Browse movies →</Link>
              </p>
            )}
          </div>

          {bookings.map((booking) => {
            const badge = statusBadge(booking);
            return (
              <div key={booking._id} className="ticket-history-item" style={{ marginTop: '1.75rem' }}>
                <span className="ticket-status-badge" style={{ color: badge.color, backgroundColor: `${badge.color}22`, border: `1px solid ${badge.color}55` }}>
                  {badge.label}
                </span>
                <Ticket
                  posterUrl={resolveMediaUrl(booking.movie?.poster || '')}
                  movieTitle={booking.movie?.title || 'Deleted Movie'}
                  date={booking.date}
                  showtime={booking.showtime}
                  audi={booking.audi}
                  seats={booking.seats}
                  bookingId={booking._id}
                  customerName={user?.fullName || 'Guest'}
                />
              </div>
            );
          })}
        </div>
      </main>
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
};
