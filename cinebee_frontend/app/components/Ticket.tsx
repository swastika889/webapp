'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface TicketProps {
  posterUrl: string;
  movieTitle: string;
  date: string;
  showtime: string;
  audi: string;
  seats: string[];
  bookingId: string;
  customerName: string;
}

export default function Ticket({
  posterUrl,
  movieTitle,
  date,
  showtime,
  audi,
  seats,
  bookingId,
  customerName,
}: TicketProps): React.ReactElement {
  const qrValue = [
    'CINEBEE-TICKET',
    `Movie: ${movieTitle}`,
    `Date: ${date} ${showtime}`,
    `Screen: ${audi}`,
    `Seats: ${seats.join(', ')}`,
    `Guest: ${customerName}`,
    `Booking: ${bookingId}`,
  ].join('\n');

  return (
    <div className="ticket-card">
      <style>{`
        .ticket-card {
          position: relative;
          display: flex;
          background: linear-gradient(150deg, #141a38 0%, #0a0d1f 75%);
          border-radius: 18px;
          border: 1px solid rgba(240, 180, 41, 0.25);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.55);
          max-width: 540px;
          width: 100%;
          margin: 0 auto;
        }
        .ticket-main {
          flex: 1;
          min-width: 0;
          display: flex;
          gap: 1rem;
          padding: 1.5rem;
        }
        .ticket-poster {
          width: 92px;
          height: 138px;
          object-fit: cover;
          border-radius: 10px;
          flex-shrink: 0;
          box-shadow: 0 8px 18px rgba(0, 0, 0, 0.45);
        }
        .ticket-details {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        .ticket-brand {
          color: #f0b429;
          font-size: 0.65rem;
          letter-spacing: 2.5px;
          font-weight: 700;
          margin-bottom: 0.4rem;
        }
        .ticket-title {
          color: #ffffff;
          font-size: 1.2rem;
          font-weight: 700;
          font-family: Georgia, 'Times New Roman', serif;
          line-height: 1.2;
          margin-bottom: 0.75rem;
          overflow-wrap: anywhere;
        }
        .ticket-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.55rem 1rem;
          margin-bottom: 0.75rem;
        }
        .ticket-field {
          min-width: 0;
        }
        .ticket-label {
          display: block;
          color: #7d8aa3;
          font-size: 0.62rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 1px;
        }
        .ticket-value {
          display: block;
          color: #e5eaf3;
          font-size: 0.85rem;
          font-weight: 600;
          overflow-wrap: anywhere;
        }
        .ticket-bookingid {
          margin-top: auto;
          color: #5c6a85;
          font-size: 0.65rem;
          letter-spacing: 0.5px;
          padding-top: 0.5rem;
        }
        .ticket-perforation {
          position: relative;
          width: 0;
          border-left: 2px dashed rgba(255, 255, 255, 0.22);
          margin: 16px 0;
          flex-shrink: 0;
        }
        .ticket-notch {
          position: absolute;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #0a0d1f;
          left: -11px;
        }
        .ticket-notch-top {
          top: -11px;
        }
        .ticket-notch-bottom {
          bottom: -11px;
        }
        .ticket-stub {
          width: 132px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 1.25rem 0.75rem;
          text-align: center;
        }
        .ticket-stub-qr {
          background: #ffffff;
          padding: 8px;
          border-radius: 8px;
          line-height: 0;
        }
        .ticket-stub-label {
          color: #7d8aa3;
          font-size: 0.58rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }
        .ticket-stub-seats {
          color: #f0b429;
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 1px;
        }
        @media (max-width: 480px) {
          .ticket-card {
            flex-direction: column;
          }
          .ticket-perforation {
            width: auto;
            height: 0;
            border-left: none;
            border-top: 2px dashed rgba(255, 255, 255, 0.22);
            margin: 0 16px;
          }
          .ticket-notch {
            top: -11px;
            left: auto;
          }
          .ticket-notch-top {
            left: -11px;
          }
          .ticket-notch-bottom {
            left: auto;
            right: -11px;
          }
        }
      `}</style>

      <div className="ticket-main">
        <img className="ticket-poster" src={posterUrl} alt={movieTitle} />
        <div className="ticket-details">
          <span className="ticket-brand">🐝 CINEBEE</span>
          <h2 className="ticket-title">{movieTitle}</h2>
          <div className="ticket-grid">
            <div className="ticket-field">
              <span className="ticket-label">Date</span>
              <span className="ticket-value">{date}</span>
            </div>
            <div className="ticket-field">
              <span className="ticket-label">Time</span>
              <span className="ticket-value">{showtime}</span>
            </div>
            <div className="ticket-field">
              <span className="ticket-label">Screen</span>
              <span className="ticket-value">{audi}</span>
            </div>
            <div className="ticket-field">
              <span className="ticket-label">Seats</span>
              <span className="ticket-value">{seats.join(', ')}</span>
            </div>
            <div className="ticket-field" style={{ gridColumn: '1 / -1' }}>
              <span className="ticket-label">Guest</span>
              <span className="ticket-value">{customerName}</span>
            </div>
          </div>
          <p className="ticket-bookingid">Booking ID: {bookingId}</p>
        </div>
      </div>

      <div className="ticket-perforation">
        <span className="ticket-notch ticket-notch-top" />
        <span className="ticket-notch ticket-notch-bottom" />
      </div>

      <div className="ticket-stub">
        <div className="ticket-stub-qr">
          <QRCodeSVG value={qrValue} size={88} bgColor="#ffffff" fgColor="#0a0d1f" level="M" />
        </div>
        <span className="ticket-stub-label">Scan to Verify</span>
        <span className="ticket-stub-seats">{seats.join(' · ')}</span>
      </div>
    </div>
  );
}
