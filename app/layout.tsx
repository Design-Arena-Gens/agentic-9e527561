import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-display',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'Story to Video Studio',
  description: 'Transform written stories into narrated storybook videos ready for YouTube.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`bg-slate-950 text-slate-100 ${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen font-body antialiased">
        {children}
      </body>
    </html>
  );
}
