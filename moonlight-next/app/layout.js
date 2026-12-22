import './globals.css';

export const metadata = { title: 'Moonlight · Past, Now, Soon' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
