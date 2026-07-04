import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Compliant',
  description:
    'Altijd aantoonbaar compliant onder de EU AI Act — training, AI-register, beleid en audit-export voor het MKB.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
