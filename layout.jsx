import './globals.css';

export const metadata = {
  title: 'CineBee – Book Your Tickets',
  description: 'Sign in or create your CineBee account',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
