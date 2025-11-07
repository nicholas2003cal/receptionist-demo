'use client';
import './globals.css';
import { usePathname } from 'next/navigation'
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideBg =
    (pathname && pathname.startsWith('/demo/call')) ||
    (pathname && pathname.startsWith('/pricing'));

  return (
    <html lang="en">
      <body className={hideBg ? 'no-bg' : ''}>
        {!hideBg && <div className="page-bg" />}
        {children}
      </body>
    </html>
  );
}
