'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from '../../components/ProtectedRoute';
import Background from '../../components/Background';
import Ticket from '../../components/Ticket';
import { API_BASE, resolveMediaUrl } from '@/lib/api';

interface VerifiedBooking {
  _id: string;
  audi: string;
  date: string;
  showtime: string;
  seats: string[];
  totalPrice: number;
  status: string;
  paymentStatus: string;
  movie: { _id: string; title: string; poster: string } | null;
}

type ViewState = 'checking' | 'success' | 'failed' | 'error';

function PaymentCallbackInner(): React.ReactElement {
  const searchParams = useSearchParams();
  const { token, user } = useAuth();
  const [state, setState] = useState<ViewState>('checking');
  const [booking, setBooking] = useState<VerifiedBooking | null>(null);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const pidx = searchParams.get('pidx');
    if (!token || !pidx) return;

    fetch(`${API_BASE}/api/v1/payments/khalti/verify`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pidx }),
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          setMessage(data.error || 'Could not verify payment');
          setState('error');
          return;
        }
        setBooking(data.booking);
        setState(data.status === 'Completed' ? 'success' : 'failed');
      })
      .catch(() => {
        setMessage('Could not reach the server to verify payment');
        setState('error');
      });
  }, [searchParams, token]);

  return (
    <ProtectedRoute>
      <Background />

      <main
        style={{
          position: 'relative',
          zIndex: 2,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
        }}
      >
        {state === 'checking' && (
          <div className="auth-card" style={{ maxWidth: '440px', width: '100%', textAlign: 'center' }}>
            <span className="spinner" style={{ margin: '0 auto 1.25rem' }} />
            <h1 className="auth-headline" style={{ fontSize: '1.4rem' }}>Confirming your payment…</h1>
            <p style={{ color: '#9fb3c8', fontSize: '0.9rem' }}>Please don&apos;t close this page.</p>
          </div>
        )}

        {state === 'success' && booking && (
          <div style={{ width: '100%', maxWidth: '560px', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>✅</div>
            <h1 className="auth-headline" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
              Payment Successful! Here&apos;s your ticket
            </h1>
            <Ticket
              posterUrl={resolveMediaUrl(booking.movie?.poster || '')}
              movieTitle={booking.movie?.title || 'CineBee Movie'}
              date={booking.date}
              showtime={booking.showtime}
              audi={booking.audi}
              seats={booking.seats}
              bookingId={booking._id}
              customerName={user?.fullName || 'Guest'}
            />
            <Link
              href="/"
              className="btn-primary"
              style={{ display: 'inline-block', textDecoration: 'none', marginTop: '2rem', width: 'auto', padding: '0.85rem 2.5rem' }}
            >
              Back to Home
            </Link>
          </div>
        )}

        {state === 'failed' && (
          <div className="auth-card" style={{ maxWidth: '440px', width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⚠</div>
            <h1 className="auth-headline" style={{ fontSize: '1.5rem' }}>Payment Not Completed</h1>
            <p style={{ color: '#9fb3c8', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Your payment was cancelled or didn&apos;t go through, so this booking was released. No charge was made.
            </p>
            <Link href="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Back to Home
            </Link>
          </div>
        )}

        {state === 'error' && (
          <div className="auth-card" style={{ maxWidth: '440px', width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⚠</div>
            <h1 className="auth-headline" style={{ fontSize: '1.5rem' }}>Something Went Wrong</h1>
            <p style={{ color: '#ff6b6b', fontSize: '0.9rem', marginBottom: '1.25rem' }}>{message}</p>
            <Link href="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Back to Home
            </Link>
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}

export default function PaymentCallbackPage(): React.ReactElement {
  return (
    <Suspense fallback={null}>
      <PaymentCallbackInner />
    </Suspense>
  );
}
