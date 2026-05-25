import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CineBee – Book Your Tickets',
  description: 'Sign in or create your CineBee account',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
