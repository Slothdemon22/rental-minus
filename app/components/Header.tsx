'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`bg-white border-b border-[#e2e8f0] sticky top-0 z-50 transition-all duration-300 ${
      scrolled ? 'shadow-md backdrop-blur-md bg-white/98' : 'backdrop-blur-sm bg-white/95'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-20">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#2563eb] to-[#1e40af] rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-[#1a1a1a] group-hover:text-[#2563eb] transition-colors">Rental Platform</div>
              <div className="text-xs sm:text-sm text-[#64748b] -mt-0.5 hidden sm:block">Property Management</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6">
            <Link
              href="/"
              className="text-[#64748b] hover:text-[#2563eb] transition-colors text-sm font-medium relative group"
            >
              Home
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#2563eb] group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link
              href="/properties"
              className="text-[#64748b] hover:text-[#2563eb] transition-colors text-sm font-medium relative group"
            >
              Browse Properties
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#2563eb] group-hover:w-full transition-all duration-300"></span>
            </Link>
            <div className="relative group">
              <button className="text-[#64748b] hover:text-[#2563eb] transition-colors text-sm font-medium flex items-center gap-1.5 py-2">
                For Agencies
                <svg className="w-4 h-4 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl border border-[#e2e8f0] shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2">
                <div className="p-2">
                  <Link
                    href="/signup"
                    className="block px-4 py-2.5 text-sm text-[#1a1a1a] hover:bg-[#f8fafc] rounded-lg transition-colors"
                  >
                    Register Agency
                  </Link>
                  <Link
                    href="/agency"
                    className="block px-4 py-2.5 text-sm text-[#1a1a1a] hover:bg-[#f8fafc] rounded-lg transition-colors"
                  >
                    Agency Dashboard
                  </Link>
                </div>
              </div>
            </div>
            <div className="h-6 w-px bg-[#e2e8f0] mx-2"></div>
            <Link
              href="/login"
              className="text-[#64748b] hover:text-[#2563eb] transition-colors text-sm font-medium px-3 py-2 rounded-lg hover:bg-[#f8fafc]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="bg-gradient-to-r from-[#2563eb] to-[#1e40af] text-white px-5 py-2.5 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 text-sm font-medium"
            >
              Get started
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-[#1a1a1a] p-2 rounded-lg hover:bg-[#f8fafc] transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="border-t border-[#e2e8f0] py-4">
            <nav className="flex flex-col gap-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc] transition-colors text-sm font-medium px-4 py-2.5 rounded-lg"
              >
                Home
              </Link>
              <Link
                href="/properties"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc] transition-colors text-sm font-medium px-4 py-2.5 rounded-lg"
              >
                Browse Properties
              </Link>
              <div className="px-4 py-2">
                <div className="text-sm font-semibold text-[#1a1a1a] mb-2">For Agencies</div>
                <div className="pl-4 space-y-1">
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc] transition-colors px-3 py-2 rounded-lg"
                  >
                    Register Agency
                  </Link>
                  <Link
                    href="/agency"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc] transition-colors px-3 py-2 rounded-lg"
                  >
                    Agency Dashboard
                  </Link>
                </div>
              </div>
              <div className="h-px bg-[#e2e8f0] my-2 mx-4"></div>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#64748b] hover:text-[#2563eb] hover:bg-[#f8fafc] transition-colors text-sm font-medium px-4 py-2.5 rounded-lg"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-gradient-to-r from-[#2563eb] to-[#1e40af] text-white px-4 py-2.5 rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium text-center mx-4"
              >
                Get started
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

