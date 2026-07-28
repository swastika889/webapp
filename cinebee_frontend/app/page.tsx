'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Background from './components/Background';
import { API_BASE, resolveMediaUrl } from '@/lib/api';

interface Movie {
  _id: string;
  title: string;
  language: string;
  genre: string[];
  durationMinutes: number;
  poster: string;
  status: 'now_showing' | 'coming_soon';
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} Mins`;
  if (mins === 0) return `${hours} Hour${hours > 1 ? 's' : ''}`;
  return `${hours} Hour${hours > 1 ? 's' : ''} ${mins} Mins`;
}

export default function Home(): React.ReactElement | null {
  const { logout, user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'showing' | 'coming'>('showing');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (user?.isAdmin) {
      router.push('/admin');
    }
  }, [user, router]);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/movies`)
      .then((res) => res.json())
      .then((data) => setMovies(Array.isArray(data) ? data : []))
      .catch(() => setMovies([]))
      .finally(() => setLoading(false));
  }, []);

  const tabMovies = movies.filter((m) => (activeTab === 'showing' ? m.status === 'now_showing' : m.status === 'coming_soon'));

  const filteredMovies = selectedLanguage === 'all'
    ? tabMovies
    : tabMovies.filter((m) => m.language.toLowerCase() === selectedLanguage.toLowerCase());

  if (user?.isAdmin) {
    return null;
  }

  return (
    <ProtectedRoute>
      <Background />

      <style>{`
        /* Radial gradient background fitting parameters */
        body {
          background: radial-gradient(circle at center, #121633 0%, #080a15 100%) !important;
        }

        .header-nav {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 100;
          background: rgba(8, 10, 21, 0.75);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .header-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.25rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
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
        .lang-select {
          background: #e2e8f0;
          color: #1e293b;
          border: none;
          padding: 0.5rem 1.25rem;
          border-radius: 20px;
          font-weight: 500;
          font-size: 0.85rem;
          cursor: pointer;
          outline: none;
          transition: background 0.2s;
          text-align: center;
        }
        .lang-select:hover {
          background: #cbd5e1;
        }
        .tab-section {
          background: rgba(10, 15, 41, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 30px;
          padding: 0.4rem;
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 3.5rem;
          max-width: 480px;
          margin-left: auto;
          margin-right: auto;
          backdrop-filter: blur(10px);
        }
        .tab-trigger {
          flex: 1;
          background: none;
          border: none;
          padding: 0.75rem 1.5rem;
          color: #9fb3c8;
          font-size: 0.95rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          cursor: pointer;
          position: relative;
          transition: color 0.3s;
          text-transform: uppercase;
        }
        .tab-trigger.active {
          color: #ffffff;
        }
        .tab-trigger.active::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 15%;
          width: 70%;
          height: 3px;
          background: #7396ff;
          border-radius: 2px;
          box-shadow: 0 0 10px rgba(115, 150, 255, 0.6);
        }
        .movies-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 2.5rem;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem 5rem 2rem;
        }
        .movie-card {
          background: transparent;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s;
          cursor: pointer;
          position: relative;
          text-decoration: none;
          display: block;
        }
        .movie-card:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(240, 180, 41, 0.2);
        }
        .poster-container {
          position: relative;
          width: 100%;
          height: 280px;
          overflow: hidden;
        }
        .poster-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }
        .movie-card:hover .poster-img {
          transform: scale(1.08);
        }
        .card-notch {
          position: absolute;
          width: 16px;
          height: 16px;
          background: #080a15;
          border-radius: 50%;
          z-index: 10;
        }
        .notch-left {
          left: -8px;
          bottom: 120px;
        }
        .notch-right {
          right: -8px;
          bottom: 120px;
        }
        .card-info {
          height: 128px;
          padding: 1.25rem 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          transition: background-color 0.3s, color 0.3s;
        }
        .info-showing {
          background: #fffdf0;
          color: #0c0f24;
        }
        .info-coming {
          background: #7396ff;
          color: #ffffff;
        }
        .movie-title {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 0.4rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          width: 100%;
        }
        .movie-meta {
          font-size: 0.8rem;
          opacity: 0.85;
          margin-bottom: 0.4rem;
        }
        .movie-duration {
          font-size: 0.75rem;
          opacity: 0.75;
          font-weight: 500;
        }
        .empty-state {
          text-align: center;
          color: #9fb3c8;
          padding: 4rem 2rem;
        }
      `}</style>

      {/* Header */}
      <header className="header-nav">
        <div className="header-container">
          <Link href="/" className="logo-box">
            <div className="logo-circle">🐝</div>
            <span className="logo-text" style={{ margin: 0 }}>
              CINE<span>BEE</span>
            </span>
          </Link>

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="lang-select"
          >
            <option value="all">Select Language</option>
            <option value="english">English</option>
            <option value="hindi">Hindi</option>
            <option value="nepali">Nepali</option>
          </select>

          <div className="nav-icons-container">
            <Link href="/" className="nav-icon-btn" title="Home">
              🏠
            </Link>
            <Link href="/profile" className="nav-icon-btn" title="Profile">
              👤
            </Link>
            <button onClick={logout} className="nav-icon-btn" title="Logout">
              🚪
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ position: 'relative', zIndex: 2, paddingTop: '8rem', minHeight: '100vh' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>

          {/* Tab buttons */}
          <div className="tab-section">
            <button
              onClick={() => setActiveTab('showing')}
              className={`tab-trigger ${activeTab === 'showing' ? 'active' : ''}`}
            >
              Now Showing
            </button>
            <button
              onClick={() => setActiveTab('coming')}
              className={`tab-trigger ${activeTab === 'coming' ? 'active' : ''}`}
            >
              Coming Soon
            </button>
          </div>

        </div>

        {/* Movie Grid */}
        {loading ? (
          <p className="empty-state">Loading movies…</p>
        ) : filteredMovies.length === 0 ? (
          <p className="empty-state">No movies to show here yet.</p>
        ) : (
          <div className="movies-grid">
            {filteredMovies.map((movie) => (
              <Link href={`/movie/${movie._id}`} key={movie._id} className="movie-card">
                <div className="poster-container">
                  <img src={resolveMediaUrl(movie.poster)} alt={movie.title} className="poster-img" />
                </div>

                {/* Notched cutouts */}
                <div className="card-notch notch-left"></div>
                <div className="card-notch notch-right"></div>

                <div className={`card-info ${activeTab === 'showing' ? 'info-showing' : 'info-coming'}`}>
                  <h3 className="movie-title">{movie.title}</h3>
                  <p className="movie-meta">{movie.language} | {movie.genre.join(', ')}</p>
                  <p className="movie-duration">{formatDuration(movie.durationMinutes)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}
