'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import AdminRoute from '../components/AdminRoute';
import Background from '../components/Background';
import { API_BASE, resolveMediaUrl } from '@/lib/api';

type Tab = 'bookings' | 'users' | 'movies';

interface AuditoriumRow {
  name: string;
  rows: number;
  seatsPerRow: number;
  showtimes: string[];
}

interface BookingRow {
  _id: string;
  user: { _id: string; fullName: string; email: string; username: string } | null;
  movie: { _id: string; title: string; poster: string } | null;
  audi: string;
  date: string;
  showtime: string;
  seats: string[];
  totalPrice: number;
  status: string;
  createdAt: string;
}

interface UserRow {
  _id: string;
  fullName: string;
  email: string;
  username: string;
  avatar: string | null;
  isAdmin: boolean;
  createdAt: string;
}

interface MovieRow {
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
  auditoriums: AuditoriumRow[];
  price: number;
}

type AuditoriumFormState = {
  name: string;
  rows: string;
  seatsPerRow: string;
  showtimes: string;
};

type MovieFormState = {
  title: string;
  genre: string;
  description: string;
  releaseYear: string;
  durationMinutes: string;
  rating: string;
  language: string;
  poster: string;
  cast: string;
  director: string;
  status: 'now_showing' | 'coming_soon';
  auditoriums: AuditoriumFormState[];
  price: string;
};

type UserFormState = {
  fullName: string;
  email: string;
  username: string;
  password: string;
  isAdmin: boolean;
};

type BookingFormState = {
  userId: string;
  movieId: string;
  audiName: string;
  date: string;
  showtime: string;
  seats: string;
  totalPrice: string;
  status: string;
};

interface MovieModalState {
  mode: 'create' | 'edit';
  id?: string;
  form: MovieFormState;
}
interface UserModalState {
  mode: 'create' | 'edit';
  id?: string;
  form: UserFormState;
}
interface BookingModalState {
  mode: 'create' | 'edit';
  id?: string;
  form: BookingFormState;
}

const emptyAuditorium: AuditoriumFormState = { name: '', rows: '7', seatsPerRow: '8', showtimes: '' };

const emptyMovieForm: MovieFormState = {
  title: '',
  genre: '',
  description: '',
  releaseYear: String(new Date().getFullYear()),
  durationMinutes: '120',
  rating: '0',
  language: 'English',
  poster: '',
  cast: '',
  director: '',
  status: 'now_showing',
  auditoriums: [],
  price: '250',
};

const emptyUserForm: UserFormState = {
  fullName: '',
  email: '',
  username: '',
  password: '',
  isAdmin: false,
};

const emptyBookingForm: BookingFormState = {
  userId: '',
  movieId: '',
  audiName: '',
  date: new Date().toISOString().slice(0, 10),
  showtime: '',
  seats: '',
  totalPrice: '',
  status: 'confirmed',
};

function movieToForm(m: MovieRow): MovieFormState {
  return {
    title: m.title,
    genre: m.genre.join(', '),
    description: m.description,
    releaseYear: String(m.releaseYear),
    durationMinutes: String(m.durationMinutes),
    rating: String(m.rating),
    language: m.language,
    poster: m.poster,
    cast: m.cast.join(', '),
    director: m.director,
    status: m.status,
    auditoriums: m.auditoriums.map((a) => ({
      name: a.name,
      rows: String(a.rows),
      seatsPerRow: String(a.seatsPerRow),
      showtimes: a.showtimes.join(', '),
    })),
    price: String(m.price),
  };
}

function userToForm(u: UserRow): UserFormState {
  return {
    fullName: u.fullName,
    email: u.email,
    username: u.username,
    password: '',
    isAdmin: u.isAdmin,
  };
}

function bookingToForm(b: BookingRow): BookingFormState {
  return {
    userId: b.user?._id || '',
    movieId: b.movie?._id || '',
    audiName: b.audi || '',
    date: b.date || new Date().toISOString().slice(0, 10),
    showtime: b.showtime,
    seats: b.seats.join(', '),
    totalPrice: String(b.totalPrice),
    status: b.status,
  };
}

export default function AdminPage(): React.ReactElement {
  const { token, logout, user: currentUser } = useAuth();
  const [tab, setTab] = useState<Tab>('bookings');

  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [movies, setMovies] = useState<MovieRow[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string>('');
  const [toast, setToast] = useState<string>('');

  const [movieModal, setMovieModal] = useState<MovieModalState | null>(null);
  const [userModal, setUserModal] = useState<UserModalState | null>(null);
  const [bookingModal, setBookingModal] = useState<BookingModalState | null>(null);

  const authHeaders = useCallback(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  );

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [bookingsRes, usersRes, moviesRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/admin/bookings`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/v1/admin/users`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/v1/movies`, { headers: authHeaders() }),
      ]);

      if (!bookingsRes.ok || !usersRes.ok || !moviesRes.ok) {
        throw new Error('Failed to load admin data');
      }

      setBookings(await bookingsRes.json());
      setUsers(await usersRes.json());
      setMovies(await moviesRes.json());
    } catch (err: any) {
      setError(err.message || 'Something went wrong loading the admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [token, authHeaders]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  // ---------- Movies ----------
  const openCreateMovie = () => setMovieModal({ mode: 'create', form: emptyMovieForm });
  const openEditMovie = (m: MovieRow) => setMovieModal({ mode: 'edit', id: m._id, form: movieToForm(m) });
  const closeMovieModal = () => setMovieModal(null);
  const handleMovieFormChange = (field: keyof MovieFormState, value: string) => {
    setMovieModal((prev) => (prev ? { ...prev, form: { ...prev.form, [field]: value } } : prev));
  };

  const handleAuditoriumChange = (index: number, field: keyof AuditoriumFormState, value: string) => {
    setMovieModal((prev) => {
      if (!prev) return prev;
      const auditoriums = prev.form.auditoriums.map((a, i) => (i === index ? { ...a, [field]: value } : a));
      return { ...prev, form: { ...prev.form, auditoriums } };
    });
  };

  const addAuditorium = () => {
    setMovieModal((prev) => (prev ? { ...prev, form: { ...prev.form, auditoriums: [...prev.form.auditoriums, { ...emptyAuditorium }] } } : prev));
  };

  const removeAuditorium = (index: number) => {
    setMovieModal((prev) => (prev ? { ...prev, form: { ...prev.form, auditoriums: prev.form.auditoriums.filter((_, i) => i !== index) } } : prev));
  };

  const handleSaveMovie = async () => {
    if (!movieModal) return;
    const f = movieModal.form;
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: f.title,
        genre: f.genre.split(',').map((s) => s.trim()).filter(Boolean),
        description: f.description,
        releaseYear: Number(f.releaseYear),
        durationMinutes: Number(f.durationMinutes),
        rating: Number(f.rating),
        language: f.language,
        poster: f.poster,
        cast: f.cast.split(',').map((s) => s.trim()).filter(Boolean),
        director: f.director,
        status: f.status,
        auditoriums: f.auditoriums
          .filter((a) => a.name.trim())
          .map((a) => ({
            name: a.name.trim(),
            rows: Number(a.rows) || 7,
            seatsPerRow: Number(a.seatsPerRow) || 8,
            showtimes: a.showtimes.split(',').map((s) => s.trim()).filter(Boolean),
          })),
        price: Number(f.price),
      };

      const url = movieModal.mode === 'create' ? `${API_BASE}/api/v1/admin/movies` : `${API_BASE}/api/v1/admin/movies/${movieModal.id}`;
      const method = movieModal.mode === 'create' ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save movie');

      if (movieModal.mode === 'create') {
        setMovies((prev) => [data, ...prev]);
        showToast('Movie added');
      } else {
        setMovies((prev) => prev.map((m) => (m._id === data._id ? data : m)));
        showToast('Movie updated');
      }
      closeMovieModal();
    } catch (err: any) {
      setError(err.message || 'Failed to save movie');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMovie = async (movie: MovieRow) => {
    if (!confirm(`Delete "${movie.title}"? This cannot be undone.`)) return;
    setDeletingId(movie._id);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/movies/${movie._id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete movie');

      setMovies((prev) => prev.filter((m) => m._id !== movie._id));
      showToast('Movie deleted');
    } catch (err: any) {
      setError(err.message || 'Failed to delete movie');
    } finally {
      setDeletingId('');
    }
  };

  // ---------- Users ----------
  const openCreateUser = () => setUserModal({ mode: 'create', form: emptyUserForm });
  const openEditUser = (u: UserRow) => setUserModal({ mode: 'edit', id: u._id, form: userToForm(u) });
  const closeUserModal = () => setUserModal(null);
  const handleUserFormChange = (field: keyof UserFormState, value: string | boolean) => {
    setUserModal((prev) => (prev ? { ...prev, form: { ...prev.form, [field]: value } } : prev));
  };

  const handleSaveUser = async () => {
    if (!userModal) return;
    const f = userModal.form;
    setSaving(true);
    setError('');
    try {
      if (userModal.mode === 'create') {
        const res = await fetch(`${API_BASE}/api/v1/admin/users`, {
          method: 'POST',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(f),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create user');
        await loadAll();
        showToast('User added');
      } else {
        const payload: Record<string, unknown> = {
          fullName: f.fullName,
          email: f.email,
          username: f.username,
          isAdmin: f.isAdmin,
        };
        if (f.password) payload.password = f.password;

        const res = await fetch(`${API_BASE}/api/v1/admin/users/${userModal.id}`, {
          method: 'PUT',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update user');
        setUsers((prev) => prev.map((u) => (u._id === data._id ? data : u)));
        showToast('User updated');
      }
      closeUserModal();
    } catch (err: any) {
      setError(err.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (u: UserRow) => {
    if (u._id === currentUser?.id) return;
    if (!confirm(`Delete user "${u.fullName}" (${u.email})? This cannot be undone.`)) return;
    setDeletingId(u._id);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/users/${u._id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');

      setUsers((prev) => prev.filter((usr) => usr._id !== u._id));
      showToast('User deleted');
    } catch (err: any) {
      setError(err.message || 'Failed to delete user');
    } finally {
      setDeletingId('');
    }
  };

  // ---------- Bookings ----------
  const openCreateBooking = () => setBookingModal({ mode: 'create', form: emptyBookingForm });
  const openEditBooking = (b: BookingRow) => setBookingModal({ mode: 'edit', id: b._id, form: bookingToForm(b) });
  const closeBookingModal = () => setBookingModal(null);
  const handleBookingFormChange = (field: keyof BookingFormState, value: string) => {
    setBookingModal((prev) => {
      if (!prev) return prev;
      const nextForm = { ...prev.form, [field]: value };
      if (field === 'movieId') {
        nextForm.audiName = '';
        nextForm.showtime = '';
      }
      if (field === 'audiName') {
        nextForm.showtime = '';
      }
      if (field === 'movieId' || field === 'seats') {
        const movie = movies.find((m) => m._id === nextForm.movieId);
        const seatCount = nextForm.seats.split(',').map((s) => s.trim()).filter(Boolean).length || 1;
        if (movie) nextForm.totalPrice = String(movie.price * seatCount);
      }
      return { ...prev, form: nextForm };
    });
  };

  const handleSaveBooking = async () => {
    if (!bookingModal) return;
    const f = bookingModal.form;
    setSaving(true);
    setError('');
    try {
      const seats = f.seats.split(',').map((s) => s.trim()).filter(Boolean);

      if (bookingModal.mode === 'create') {
        const payload = {
          user: f.userId,
          movie: f.movieId,
          audi: f.audiName,
          date: f.date,
          showtime: f.showtime,
          seats,
          totalPrice: f.totalPrice ? Number(f.totalPrice) : undefined,
          status: f.status,
        };
        const res = await fetch(`${API_BASE}/api/v1/admin/bookings`, {
          method: 'POST',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create booking');
        setBookings((prev) => [data, ...prev]);
        showToast('Booking added');
      } else {
        const payload = {
          user: f.userId,
          movie: f.movieId,
          audi: f.audiName,
          date: f.date,
          showtime: f.showtime,
          seats,
          totalPrice: Number(f.totalPrice),
          status: f.status,
        };
        const res = await fetch(`${API_BASE}/api/v1/admin/bookings/${bookingModal.id}`, {
          method: 'PUT',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update booking');
        setBookings((prev) => prev.map((b) => (b._id === data._id ? data : b)));
        showToast('Booking updated');
      }
      closeBookingModal();
    } catch (err: any) {
      setError(err.message || 'Failed to save booking');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBooking = async (b: BookingRow) => {
    if (!confirm('Delete this booking? This cannot be undone.')) return;
    setDeletingId(b._id);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/bookings/${b._id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete booking');

      setBookings((prev) => prev.filter((booking) => booking._id !== b._id));
      showToast('Booking deleted');
    } catch (err: any) {
      setError(err.message || 'Failed to delete booking');
    } finally {
      setDeletingId('');
    }
  };

  const selectedBookingMovie = bookingModal ? movies.find((m) => m._id === bookingModal.form.movieId) : undefined;
  const selectedBookingAudi = selectedBookingMovie?.auditoriums.find((a) => a.name === bookingModal?.form.audiName);

  return (
    <AdminRoute>
      <Background />

      <style>{`
        .admin-header {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 100;
          background: rgba(8, 10, 21, 0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .admin-header-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.25rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .admin-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
        }
        .admin-logo-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f0b429;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
        }
        .admin-nav-icons {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .admin-nav-icon {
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
        .admin-nav-icon:hover {
          color: #f0b429;
          border-color: #f0b429;
          transform: translateY(-2px);
        }
        .admin-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
        }
        .admin-tabs {
          display: flex;
          gap: 0.5rem;
        }
        .admin-tab-btn {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #9fb3c8;
          padding: 0.6rem 1.4rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .admin-tab-btn.active {
          background: #f0b429;
          color: #0a0d1f;
          border-color: #f0b429;
        }
        .admin-add-btn {
          background: rgba(240,180,41,0.12);
          border: 1px solid rgba(240,180,41,0.4);
          color: #f0b429;
          padding: 0.6rem 1.2rem;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .admin-add-btn:hover {
          background: #f0b429;
          color: #0a0d1f;
        }
        .admin-table-wrap {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          overflow-x: auto;
        }
        table.admin-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 640px;
        }
        table.admin-table th {
          text-align: left;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #9fb3c8;
          padding: 0.9rem 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          white-space: nowrap;
        }
        table.admin-table td {
          padding: 0.9rem 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          color: #e5eaf3;
          font-size: 0.88rem;
          vertical-align: top;
        }
        table.admin-table tr:last-child td {
          border-bottom: none;
        }
        .badge {
          display: inline-block;
          padding: 0.2rem 0.6rem;
          border-radius: 10px;
          font-size: 0.72rem;
          font-weight: 600;
        }
        .badge-confirmed { background: rgba(34,197,94,0.15); color: #4ade80; }
        .badge-cancelled { background: rgba(239,68,68,0.15); color: #ff6b6b; }
        .badge-admin { background: rgba(240,180,41,0.18); color: #f0b429; }
        .row-btn {
          background: none;
          border: 1px solid rgba(255,255,255,0.15);
          color: #e5eaf3;
          padding: 0.35rem 0.8rem;
          border-radius: 8px;
          font-size: 0.78rem;
          cursor: pointer;
          margin-right: 0.4rem;
          transition: all 0.15s;
        }
        .row-btn:hover { border-color: #f0b429; color: #f0b429; }
        .row-btn.danger:hover { border-color: #ef4444; color: #ff6b6b; }
        .row-btn:disabled { opacity: 0.4; cursor: not-allowed; border-color: rgba(255,255,255,0.08); color: #9fb3c8; }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
          padding: 1.5rem;
        }
        .modal-card {
          background: #12162e;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          padding: 2rem;
          width: 100%;
          max-width: 560px;
          max-height: 85vh;
          overflow-y: auto;
        }
        .modal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .modal-grid .full { grid-column: 1 / -1; }
        .modal-card select {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          padding: 0.8rem 1rem;
          color: #ffffff;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem;
          outline: none;
        }
        .modal-card select:focus {
          border-color: #f0b429;
        }
        .checkbox-inline {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .checkbox-inline label {
          margin: 0;
          text-transform: none;
          letter-spacing: normal;
          font-size: 0.85rem;
          color: #e5eaf3;
        }
        .admin-toast {
          position: fixed;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          background: #1c2340;
          border: 1px solid rgba(240,180,41,0.3);
          color: #fff;
          padding: 0.75rem 1.5rem;
          border-radius: 10px;
          font-size: 0.85rem;
          z-index: 300;
        }
      `}</style>

      <header className="admin-header">
        <div className="admin-header-inner">
          <Link href="/" className="admin-logo">
            <div className="admin-logo-circle">🐝</div>
            <span className="logo-text" style={{ margin: 0 }}>
              CINE<span>BEE</span> <span style={{ color: '#9fb3c8', fontSize: '0.75rem', fontWeight: 500 }}>Admin</span>
            </span>
          </Link>
          <div className="admin-nav-icons">
            <Link href="/profile" className="admin-nav-icon" title="Profile">👤</Link>
            <button onClick={logout} className="admin-nav-icon" title="Logout">🚪</button>
          </div>
        </div>
      </header>

      <main style={{ position: 'relative', zIndex: 2, paddingTop: '8rem', minHeight: '100vh', paddingBottom: '4rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
          <h1 className="auth-headline" style={{ marginBottom: '0.5rem' }}>
            Admin <span>Dashboard</span>
          </h1>
          <p style={{ color: '#9fb3c8', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Manage bookings, users, and the movie catalog.
          </p>

          {error && (
            <div
              style={{
                marginBottom: '1.5rem',
                fontSize: '0.85rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '8px',
                color: '#ff6b6b',
              }}
            >
              ⚠ {error}
            </div>
          )}

          <div className="admin-toolbar">
            <div className="admin-tabs">
              <button className={`admin-tab-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
                Bookings ({bookings.length})
              </button>
              <button className={`admin-tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
                Users ({users.length})
              </button>
              <button className={`admin-tab-btn ${tab === 'movies' ? 'active' : ''}`} onClick={() => setTab('movies')}>
                Movies ({movies.length})
              </button>
            </div>

            {tab === 'bookings' && (
              <button className="admin-add-btn" onClick={openCreateBooking}>+ Add Booking</button>
            )}
            {tab === 'users' && (
              <button className="admin-add-btn" onClick={openCreateUser}>+ Add User</button>
            )}
            {tab === 'movies' && (
              <button className="admin-add-btn" onClick={openCreateMovie}>+ Add Movie</button>
            )}
          </div>

          {loading ? (
            <p style={{ color: '#9fb3c8' }}>Loading…</p>
          ) : (
            <>
              {tab === 'bookings' && (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Movie</th>
                        <th>Audi</th>
                        <th>Date</th>
                        <th>Showtime</th>
                        <th>Seats</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Booked On</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.length === 0 && (
                        <tr><td colSpan={10} style={{ color: '#9fb3c8' }}>No bookings yet.</td></tr>
                      )}
                      {bookings.map((b) => (
                        <tr key={b._id}>
                          <td>
                            {b.user ? (
                              <>
                                <div>{b.user.fullName}</div>
                                <div style={{ color: '#9fb3c8', fontSize: '0.78rem' }}>{b.user.email}</div>
                              </>
                            ) : (
                              <span style={{ color: '#9fb3c8' }}>Deleted user</span>
                            )}
                          </td>
                          <td>
                            {b.movie ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <img
                                  src={resolveMediaUrl(b.movie.poster)}
                                  alt={b.movie.title}
                                  style={{ width: '32px', height: '48px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                                />
                                <span>{b.movie.title}</span>
                              </div>
                            ) : (
                              <span style={{ color: '#9fb3c8' }}>Deleted movie</span>
                            )}
                          </td>
                          <td>{b.audi}</td>
                          <td>{b.date}</td>
                          <td>{b.showtime}</td>
                          <td>{b.seats.join(', ')}</td>
                          <td>Rs. {b.totalPrice}</td>
                          <td>
                            <span className={`badge ${b.status === 'confirmed' ? 'badge-confirmed' : 'badge-cancelled'}`}>
                              {b.status}
                            </span>
                          </td>
                          <td>{new Date(b.createdAt).toLocaleString()}</td>
                          <td>
                            <button className="row-btn" onClick={() => openEditBooking(b)}>Edit</button>
                            <button
                              className="row-btn danger"
                              disabled={deletingId === b._id}
                              onClick={() => handleDeleteBooking(b)}
                            >
                              {deletingId === b._id ? 'Deleting…' : 'Delete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === 'users' && (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Full Name</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>{u.fullName}</td>
                          <td>{u.username}</td>
                          <td>{u.email}</td>
                          <td>
                            {u.isAdmin ? <span className="badge badge-admin">Admin</span> : 'User'}
                          </td>
                          <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td>
                            <button className="row-btn" onClick={() => openEditUser(u)}>Edit</button>
                            <button
                              className="row-btn danger"
                              disabled={deletingId === u._id || u._id === currentUser?.id}
                              title={u._id === currentUser?.id ? "You can't delete your own account" : undefined}
                              onClick={() => handleDeleteUser(u)}
                            >
                              {deletingId === u._id ? 'Deleting…' : 'Delete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === 'movies' && (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Genre</th>
                        <th>Year</th>
                        <th>Duration</th>
                        <th>Rating</th>
                        <th>Status</th>
                        <th>Audis</th>
                        <th>Price</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movies.map((m) => (
                        <tr key={m._id}>
                          <td>{m.title}</td>
                          <td>{m.genre.join(', ')}</td>
                          <td>{m.releaseYear}</td>
                          <td>{m.durationMinutes} min</td>
                          <td>{m.rating}</td>
                          <td>
                            <span className={`badge ${m.status === 'now_showing' ? 'badge-confirmed' : 'badge-admin'}`}>
                              {m.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
                            </span>
                          </td>
                          <td>{m.auditoriums.length}</td>
                          <td>Rs. {m.price}</td>
                          <td>
                            <button className="row-btn" onClick={() => openEditMovie(m)}>Edit</button>
                            <button
                              className="row-btn danger"
                              disabled={deletingId === m._id}
                              onClick={() => handleDeleteMovie(m)}
                            >
                              {deletingId === m._id ? 'Deleting…' : 'Delete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Movie modal (add / edit) */}
      {movieModal && (
        <div className="modal-overlay" onClick={closeMovieModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="auth-headline" style={{ fontSize: '1.4rem', marginBottom: '1.25rem' }}>
              {movieModal.mode === 'create' ? <>Add <span>Movie</span></> : <>Edit <span>Movie</span></>}
            </h2>
            <div className="modal-grid">
              <div className="form-group full">
                <label>Title</label>
                <input value={movieModal.form.title} onChange={(e) => handleMovieFormChange('title', e.target.value)} />
              </div>
              <div className="form-group full">
                <label>Description</label>
                <input value={movieModal.form.description} onChange={(e) => handleMovieFormChange('description', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Genre (comma separated)</label>
                <input value={movieModal.form.genre} onChange={(e) => handleMovieFormChange('genre', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Language</label>
                <input value={movieModal.form.language} onChange={(e) => handleMovieFormChange('language', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Release Year</label>
                <input type="number" value={movieModal.form.releaseYear} onChange={(e) => handleMovieFormChange('releaseYear', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Duration (min)</label>
                <input type="number" value={movieModal.form.durationMinutes} onChange={(e) => handleMovieFormChange('durationMinutes', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Rating (0-10)</label>
                <input type="number" step="0.1" value={movieModal.form.rating} onChange={(e) => handleMovieFormChange('rating', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Price (Rs.)</label>
                <input type="number" value={movieModal.form.price} onChange={(e) => handleMovieFormChange('price', e.target.value)} />
              </div>
              <div className="form-group full">
                <label>Poster URL</label>
                <input value={movieModal.form.poster} onChange={(e) => handleMovieFormChange('poster', e.target.value)} />
              </div>
              <div className="form-group full">
                <label>Cast (comma separated)</label>
                <input value={movieModal.form.cast} onChange={(e) => handleMovieFormChange('cast', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Director</label>
                <input value={movieModal.form.director} onChange={(e) => handleMovieFormChange('director', e.target.value)} />
              </div>
              <div className="form-group full">
                <label>Status</label>
                <select value={movieModal.form.status} onChange={(e) => handleMovieFormChange('status', e.target.value as 'now_showing' | 'coming_soon')}>
                  <option value="now_showing">Now Showing</option>
                  <option value="coming_soon">Coming Soon</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label style={{ marginBottom: 0 }}>Auditoriums &amp; Showtimes</label>
                <button type="button" className="row-btn" onClick={addAuditorium}>+ Add Auditorium</button>
              </div>

              {movieModal.form.auditoriums.length === 0 && (
                <p style={{ color: '#9fb3c8', fontSize: '0.82rem', marginBottom: '1rem' }}>
                  No auditoriums yet — add one so customers can book seats.
                </p>
              )}

              {movieModal.form.auditoriums.map((audi, index) => (
                <div key={index} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '1rem', marginBottom: '0.85rem' }}>
                  <div className="modal-grid">
                    <div className="form-group">
                      <label>Name</label>
                      <input value={audi.name} onChange={(e) => handleAuditoriumChange(index, 'name', e.target.value)} placeholder="Audi 1" />
                    </div>
                    <div className="form-group">
                      <label>Rows</label>
                      <input type="number" value={audi.rows} onChange={(e) => handleAuditoriumChange(index, 'rows', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Seats / Row</label>
                      <input type="number" value={audi.seatsPerRow} onChange={(e) => handleAuditoriumChange(index, 'seatsPerRow', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Showtimes (comma separated)</label>
                      <input value={audi.showtimes} onChange={(e) => handleAuditoriumChange(index, 'showtimes', e.target.value)} placeholder="10:30 AM, 2:00 PM" />
                    </div>
                  </div>
                  <button type="button" className="row-btn danger" onClick={() => removeAuditorium(index)}>Remove Auditorium</button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button className="btn-primary" disabled={saving} onClick={handleSaveMovie} style={{ flex: 1 }}>
                {saving ? <span className="spinner" /> : movieModal.mode === 'create' ? 'Add Movie' : 'Save Changes'}
              </button>
              <button className="row-btn" onClick={closeMovieModal} style={{ flex: '0 0 auto', padding: '0.85rem 1.5rem' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User modal (add / edit) */}
      {userModal && (
        <div className="modal-overlay" onClick={closeUserModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="auth-headline" style={{ fontSize: '1.4rem', marginBottom: '1.25rem' }}>
              {userModal.mode === 'create' ? <>Add <span>User</span></> : <>Edit <span>User</span></>}
            </h2>

            <div className="form-group">
              <label>Full Name</label>
              <input value={userModal.form.fullName} onChange={(e) => handleUserFormChange('fullName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={userModal.form.email} onChange={(e) => handleUserFormChange('email', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Username</label>
              <input value={userModal.form.username} onChange={(e) => handleUserFormChange('username', e.target.value)} />
            </div>
            <div className="form-group">
              <label>{userModal.mode === 'create' ? 'Password' : 'New Password (leave blank to keep unchanged)'}</label>
              <input
                type="password"
                value={userModal.form.password}
                onChange={(e) => handleUserFormChange('password', e.target.value)}
                placeholder={userModal.mode === 'create' ? 'At least 8 characters' : '••••••••'}
              />
            </div>
            <div className="checkbox-inline" style={{ marginBottom: '1.25rem' }}>
              <input
                id="isAdmin"
                type="checkbox"
                checked={userModal.form.isAdmin}
                disabled={userModal.mode === 'edit' && userModal.id === currentUser?.id}
                onChange={(e) => handleUserFormChange('isAdmin', e.target.checked)}
              />
              <label htmlFor="isAdmin">Grant admin access</label>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-primary" disabled={saving} onClick={handleSaveUser} style={{ flex: 1 }}>
                {saving ? <span className="spinner" /> : userModal.mode === 'create' ? 'Add User' : 'Save Changes'}
              </button>
              <button className="row-btn" onClick={closeUserModal} style={{ flex: '0 0 auto', padding: '0.85rem 1.5rem' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking modal (add / edit) */}
      {bookingModal && (
        <div className="modal-overlay" onClick={closeBookingModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="auth-headline" style={{ fontSize: '1.4rem', marginBottom: '1.25rem' }}>
              {bookingModal.mode === 'create' ? <>Add <span>Booking</span></> : <>Edit <span>Booking</span></>}
            </h2>

            <div className="form-group">
              <label>User</label>
              <select value={bookingModal.form.userId} onChange={(e) => handleBookingFormChange('userId', e.target.value)}>
                <option value="">Select a user…</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.fullName} ({u.email})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Movie</label>
              <select value={bookingModal.form.movieId} onChange={(e) => handleBookingFormChange('movieId', e.target.value)}>
                <option value="">Select a movie…</option>
                {movies.map((m) => (
                  <option key={m._id} value={m._id}>{m.title}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Auditorium</label>
              {selectedBookingMovie && selectedBookingMovie.auditoriums.length > 0 ? (
                <select value={bookingModal.form.audiName} onChange={(e) => handleBookingFormChange('audiName', e.target.value)}>
                  <option value="">Select an auditorium…</option>
                  {selectedBookingMovie.auditoriums.map((a) => (
                    <option key={a.name} value={a.name}>{a.name}</option>
                  ))}
                </select>
              ) : (
                <input value={bookingModal.form.audiName} onChange={(e) => handleBookingFormChange('audiName', e.target.value)} placeholder="e.g. Audi 1" />
              )}
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={bookingModal.form.date} onChange={(e) => handleBookingFormChange('date', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Showtime</label>
              {selectedBookingAudi && selectedBookingAudi.showtimes.length > 0 ? (
                <select value={bookingModal.form.showtime} onChange={(e) => handleBookingFormChange('showtime', e.target.value)}>
                  <option value="">Select a showtime…</option>
                  {selectedBookingAudi.showtimes.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <input value={bookingModal.form.showtime} onChange={(e) => handleBookingFormChange('showtime', e.target.value)} placeholder="e.g. 6:15 PM" />
              )}
            </div>

            <div className="form-group">
              <label>Seats (comma separated)</label>
              <input value={bookingModal.form.seats} onChange={(e) => handleBookingFormChange('seats', e.target.value)} placeholder="A1, A2" />
            </div>
            <div className="form-group">
              <label>Total Price (Rs.)</label>
              <input type="number" value={bookingModal.form.totalPrice} onChange={(e) => handleBookingFormChange('totalPrice', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={bookingModal.form.status} onChange={(e) => handleBookingFormChange('status', e.target.value)}>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button className="btn-primary" disabled={saving} onClick={handleSaveBooking} style={{ flex: 1 }}>
                {saving ? <span className="spinner" /> : bookingModal.mode === 'create' ? 'Add Booking' : 'Save Changes'}
              </button>
              <button className="row-btn" onClick={closeBookingModal} style={{ flex: '0 0 auto', padding: '0.85rem 1.5rem' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        ✓ {toast}
      </div>
    </AdminRoute>
  );
}
