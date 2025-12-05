'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Don't show header/footer on admin, agency, manager, and inspector dashboard pages
  const hideHeaderFooter = pathname?.startsWith('/super-admin-dashboard') || pathname?.startsWith('/agency') || pathname?.startsWith('/manager') || pathname?.startsWith('/inspector');
  
  return (
    <>
      {!hideHeaderFooter && <Header />}
      {children}
      {!hideHeaderFooter && <Footer />}
    </>
  );
}

