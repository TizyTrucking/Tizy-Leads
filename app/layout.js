import './globals.css';

export const metadata = { title: 'Tizy Leads', description: 'Verified US carrier data for dispatch businesses.' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
