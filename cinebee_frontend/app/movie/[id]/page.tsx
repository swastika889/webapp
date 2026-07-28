'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from '../../components/ProtectedRoute';
import Background from '../../components/Background';
import { API_BASE, resolveMediaUrl } from '@/lib/api';

interface Auditorium {
  name: string;
  rows: number;
  seatsPerRow: number;
  showtimes: string[];
}

interface Movie {
  _id: string;
  title: string;
  genre: string[];
  description: string;
  releaseYear: number;
  durationMinutes: number;
  rating: number;
  language: string;
  poster: string;
  cast: string[];
  director: string;
  status: 'now_showing' | 'coming_soon';
  auditoriums: Auditorium[];
  price: number;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} Mins`;
  if (mins === 0) return `${hours} Hour${hours > 1 ? 's' : ''}`;
  return `${hours} Hour${hours > 1 ? 's' : ''} ${mins} Mins`;
}

function getDateTabs() {
  const tabs: { label: string; iso: string }[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    let label: string;
    if (i === 0) label = 'Today';
    else if (i === 1) label = 'Tomm';
    else label = `${d.getDate()}${d.toLocaleString('en-US', { month: 'short' })}`;
    tabs.push({ label, iso });
  }
  return tabs;
}

export default function MoviePage(): React.ReactElement | null {
  const { id } = useParams<{ id: string }>();
  const { user, token, logout } = useAuth();
  const router = useRouter();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const dateTabs = useMemo(() => getDateTabs(), []);
  const [selectedDate, setSelectedDate] = useState<string>(dateTabs[0].iso);
  const [selectedAudi, setSelectedAudi] = useState<Auditorium | null>(null);
  const [selectedShowtime, setSelectedShowtime] = useState<string>('');

  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [seatsLoading, setSeatsLoading] = useState<boolean>(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const [booking, setBooking] = useState<boolean>(false);
  const [toast, setToast] = useState<string>('');

  useEffect(() => {
    if (user?.isAdmin) {
      router.push('/admin');
    }
  }, [user, router]);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/movies/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Movie not found');
        return res.json();
      })
      .then((data) => setMovie(data))
      .catch((err) => setError(err.message || 'Failed to load movie'))
      .finally(() => setLoading(false));
  }, [id]);

  const loadSeats = useCallback(() => {
    if (!movie || !selectedAudi || !selectedShowtime) return;
    setSeatsLoading(true);
    const params = new URLSearchParams({ audi: selectedAudi.name, date: selectedDate, showtime: selectedShowtime });
    fetch(`${API_BASE}/api/v1/movies/${movie._id}/seats?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => setBookedSeats(data.bookedSeats || []))
      .catch(() => setBookedSeats([]))
      .finally(() => setSeatsLoading(false));
  }, [movie, selectedAudi, selectedShowtime, selectedDate]);

  useEffect(() => {
    setSelectedSeats([]);
    loadSeats();
  }, [loadSeats]);

  const selectShowtime = (audi: Auditorium, time: string) => {
    setSelectedAudi(audi);
    setSelectedShowtime(time);
  };

  const toggleSeat = (seatId: string) => {
    if (bookedSeats.includes(seatId)) return;
    setSelectedSeats((prev) => (prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]));
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleConfirmBooking = async () => {
    if (!movie || !selectedAudi || !selectedShowtime || selectedSeats.length === 0) return;
    setBooking(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/bookings`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movie: movie._id,
          audi: selectedAudi.name,
          date: selectedDate,
          showtime: selectedShowtime,
          seats: selectedSeats,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed');

      const payRes = await fetch(`${API_BASE}/api/v1/payments/khalti/initiate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: data._id }),
      });
      const payData = await payRes.json();
      if (!payRes.ok) throw new Error(payData.error || 'Failed to start payment');

      window.location.href = payData.payment_url;
    } catch (err: any) {
      setError(err.message || 'Booking failed. The seat map has been refreshed.');
      loadSeats();
    } finally {
      setBooking(false);
    }
  };

  if (user?.isAdmin) {
    return null;
  }

  return (
    <ProtectedRoute>
      <Background />

      <style>{`
        body { background: radial-gradient(circle at center, #121633 0%, #080a15 100%) !important; }
        .movie-header {
          position: fixed;
          top: 0; left: 0; width: 100%;
          z-index: 100;
          background: rgba(8, 10, 21, 0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .movie-header-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 1.25rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .movie-nav-icons { display: flex; align-items: center; gap: 1.5rem; }
        .movie-nav-icon {
          background: none;
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 50%;
          width: 36px; height: 36px;
          color: #ffffff; font-size: 1rem;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .movie-nav-icon:hover { color: #f0b429; border-color: #f0b429; transform: translateY(-2px); }
        .movie-layout {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 2rem 4rem;
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 2.5rem;
        }
        @media (max-width: 900px) {
          .movie-layout { grid-template-columns: 1fr; }
        }
        .poster-wrap {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.4);
        }
        .poster-wrap img {
          width: 100%;
          display: block;
          aspect-ratio: 2 / 3;
          object-fit: cover;
        }
        .movie-info-box {
          background: rgba(10, 13, 31, 0.75);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(240, 180, 41, 0.2);
          border-radius: 14px;
          padding: 1.25rem 1.5rem;
          margin-top: 1rem;
        }
        .movie-info-box p { margin-bottom: 0.6rem; font-size: 0.9rem; color: #e5eaf3; }
        .movie-info-box p:last-child { margin-bottom: 0; }
        .movie-info-box strong { color: #fff; }
        .movie-title-heading { font-size: 1.8rem; margin-bottom: 0.25rem; }
        .movie-subtitle { color: #9fb3c8; font-size: 0.9rem; margin-bottom: 1.5rem; }
        .date-tabs {
          display: flex;
          gap: 1.75rem;
          margin-bottom: 1.5rem;
          overflow-x: auto;
        }
        .date-tab {
          background: none;
          border: none;
          color: #9fb3c8;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          padding-bottom: 0.4rem;
          white-space: nowrap;
        }
        .date-tab.active {
          color: #fff;
          text-decoration: underline;
          text-underline-offset: 6px;
        }
        .audi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1.25rem;
          margin-bottom: 2rem;
        }
        .audi-card {
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .audi-card-header {
          background: #f0b429;
          color: #0a0d1f;
          font-weight: 700;
          text-align: center;
          padding: 0.7rem;
        }
        .audi-card-body {
          background: rgba(115, 150, 255, 0.12);
          padding: 1rem;
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          justify-content: center;
        }
        .showtime-btn {
          background: rgba(10, 13, 31, 0.85);
          color: #fff;
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 8px;
          padding: 0.5rem 0.9rem;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        }
        .showtime-btn:hover { border-color: #f0b429; color: #f0b429; }
        .showtime-btn.active {
          background: #f0b429;
          color: #0a0d1f;
          border-color: #f0b429;
        }
        .seat-panel {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          padding: 1.5rem;
        }
        .seat-panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(10, 13, 31, 0.85);
          border-radius: 10px;
          padding: 0.9rem 1.25rem;
          margin-bottom: 1.5rem;
          font-weight: 700;
        }
        .seat-panel-header span:last-child { color: #f0b429; }
        .seat-content {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .seat-grid {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .seat-row { display: flex; gap: 0.5rem; }
        .seat {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          font-size: 0.6rem;
        }
        .seat.available { background: #22c55e; }
        .seat.available:hover { background: #4ade80; transform: scale(1.1); }
        .seat.sold { background: #ef4444; cursor: not-allowed; opacity: 0.6; }
        .seat.selected { background: #f0b429; }
        .seat-legend {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-left: auto;
        }
        .legend-item { display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; color: #9fb3c8; }
        .legend-swatch { width: 22px; height: 22px; border-radius: 6px; }
        .booking-bar {
          margin-top: 2rem;
          background: rgba(10, 13, 31, 0.95);
          border: 1px solid rgba(240, 180, 41, 0.3);
          border-radius: 14px;
          padding: 1.25rem 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .empty-note { color: #9fb3c8; font-size: 0.9rem; }
      `}</style>

      <header className="movie-header">
        <div className="movie-header-inner">
          <Link href="/" className="logo-box" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
            <div className="logo-circle" style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0b429', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🐝</div>
            <span className="logo-text" style={{ margin: 0 }}>CINE<span>BEE</span></span>
          </Link>
          <div className="movie-nav-icons">
            <Link href="/" className="movie-nav-icon" title="Home">🏠</Link>
            <Link href="/profile" className="movie-nav-icon" title="Profile">👤</Link>
            <button onClick={logout} className="movie-nav-icon" title="Logout">🚪</button>
          </div>
        </div>
      </header>

      <main style={{ position: 'relative', zIndex: 2, paddingTop: '8rem', minHeight: '100vh' }}>
        {loading ? (
          <p className="empty-note" style={{ textAlign: 'center' }}>Loading…</p>
        ) : error && !movie ? (
          <p className="empty-note" style={{ textAlign: 'center' }}>⚠ {error}</p>
        ) : movie ? (
          <div className="movie-layout">
            {/* Left: poster + info */}
            <div>
              <div className="poster-wrap">
                <img src={resolveMediaUrl(movie.poster)} alt={movie.title} />
              </div>
              <div className="movie-info-box">
                <p><strong>Director:</strong> {movie.director || '—'}</p>
                <p><strong>Cast:</strong> {movie.cast.join(', ') || '—'}</p>
                <p><strong>Release Date:</strong> {movie.releaseYear}</p>
                <p><strong>Duration:</strong> {formatDuration(movie.durationMinutes)}</p>
              </div>
            </div>

            {/* Right: date tabs, audis, seats */}
            <div>
              <h1 className="movie-title-heading">{movie.title}</h1>
              <p className="movie-subtitle">{movie.language} · {movie.genre.join(', ')} · Rs. {movie.price} / seat</p>

              {movie.status === 'coming_soon' || movie.auditoriums.length === 0 ? (
                <p className="empty-note">Showtimes haven't been scheduled for this movie yet — check back soon.</p>
              ) : (
                <>
                  <div className="date-tabs">
                    {dateTabs.map((d) => (
                      <button
                        key={d.iso}
                        className={`date-tab ${selectedDate === d.iso ? 'active' : ''}`}
                        onClick={() => setSelectedDate(d.iso)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>

                  <div className="audi-grid">
                    {movie.auditoriums.map((audi) => (
                      <div className="audi-card" key={audi.name}>
                        <div className="audi-card-header">{audi.name}</div>
                        <div className="audi-card-body">
                          {audi.showtimes.map((time) => (
                            <button
                              key={time}
                              className={`showtime-btn ${selectedAudi?.name === audi.name && selectedShowtime === time ? 'active' : ''}`}
                              onClick={() => selectShowtime(audi, time)}
                            >
                              {time}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedAudi && selectedShowtime && (
                    <div className="seat-panel">
                      <div className="seat-panel-header">
                        <span>{movie.title}</span>
                        <span>{selectedAudi.name}</span>
                      </div>

                      {seatsLoading ? (
                        <p className="empty-note">Loading seat map…</p>
                      ) : (
                        <div className="seat-content">
                          <div className="seat-grid">
                            {Array.from({ length: selectedAudi.rows }).map((_, rowIdx) => {
                              const rowLetter = String.fromCharCode(65 + rowIdx);
                              return (
                                <div className="seat-row" key={rowLetter}>
                                  {Array.from({ length: selectedAudi.seatsPerRow }).map((__, colIdx) => {
                                    const seatId = `${rowLetter}${colIdx + 1}`;
                                    const isSold = bookedSeats.includes(seatId);
                                    const isSelected = selectedSeats.includes(seatId);
                                    return (
                                      <button
                                        key={seatId}
                                        className={`seat ${isSold ? 'sold' : isSelected ? 'selected' : 'available'}`}
                                        disabled={isSold}
                                        title={seatId}
                                        onClick={() => toggleSeat(seatId)}
                                      />
                                    );
                                  })}
                                </div>
                              );
                            })}
                          </div>

                          <div className="seat-legend">
                            <div className="legend-item"><span className="legend-swatch" style={{ background: '#22c55e' }} /> Available</div>
                            <div className="legend-item"><span className="legend-swatch" style={{ background: '#ef4444' }} /> Sold Out</div>
                            <div className="legend-item"><span className="legend-swatch" style={{ background: '#f0b429' }} /> Selected</div>
                          </div>
                        </div>
                      )}

                      {error && (
                        <p style={{ color: '#ff6b6b', fontSize: '0.85rem', marginTop: '1rem' }}>⚠ {error}</p>
                      )}

                      {selectedSeats.length > 0 && (
                        <div className="booking-bar">
                          <div>
                            <strong>{selectedSeats.length}</strong> seat{selectedSeats.length > 1 ? 's' : ''} selected ({selectedSeats.join(', ')}) — <strong>Rs. {movie.price * selectedSeats.length}</strong>
                          </div>
                          <button className="btn-primary" style={{ width: 'auto', padding: '0.85rem 2rem' }} disabled={booking} onClick={handleConfirmBooking}>
                            {booking ? <span className="spinner" /> : 'Confirm Booking'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : null}
      </main>

      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        ✓ {toast}
      </div>
    </ProtectedRoute>
  );
}
