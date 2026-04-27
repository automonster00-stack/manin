import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'מניין',
  description: 'עוקב אחר מספר המתפללים למניין',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he">
      <body>{children}</body>
    </html>
  );
}
