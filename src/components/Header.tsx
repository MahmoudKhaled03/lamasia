"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import CartIndicator from './CartIndicator';
import Image from 'next/image';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timestamp, setTimestamp] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  // Add timestamp and set mounted state after client-side hydration
  useEffect(() => {
    setTimestamp(Date.now().toString());
    setMounted(true);
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="bg-navy text-white shadow-lg h-16">
      <div className="container-custom h-full px-4">
        <div className="flex justify-between items-center h-full">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-[60px] h-[60px] sm:w-[70px] sm:h-[70px] 
                          rounded-full overflow-hidden
                          shadow-[0_0_8px_rgba(255,206,0,0.3)]
                          transition-all duration-300 ease-in-out
                          group-hover:shadow-[0_0_12px_rgba(255,206,0,0.5)]">
              {/* Use next/image and only render when mounted */}
              {mounted ? (
                <img 
                  src={`/logo.jpg${timestamp ? `?v=${timestamp}` : ''}`}
                  alt="La Masia Store Logo" 
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="eager"
                />
              ) : (
                <div className="h-full w-full bg-navy-800"></div>
              )}
            </div>
            <div className="flex items-center">
              <span className="font-montserrat font-black text-base sm:text-lg tracking-[0.15em]
                            drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]
                            transition-all duration-300 
                            group-hover:text-yellow group-hover:tracking-[0.2em]
                            bg-gradient-to-r from-white via-yellow to-white bg-clip-text text-transparent
                            animate-gradient">
                LA MASIA STORE
              </span>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-white hover:text-yellow transition-colors">
              <span>Home</span>
            </Link>
            <Link href="/products" className="text-white hover:text-yellow transition-colors">
              <span>Products</span>
            </Link>
            <Link href="/about" className="text-white hover:text-yellow transition-colors">
              <span>About</span>
            </Link>
            <Link href="/contact" className="text-white hover:text-yellow transition-colors">
              <span>Contact</span>
            </Link>
            <CartIndicator />
          </div>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-4">
            <CartIndicator />
            <button
              onClick={toggleMobileMenu}
              className="text-white focus:outline-none"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu - Only render on client */}
      {mounted && mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-navy bg-opacity-95 z-50 flex flex-col items-center justify-center space-y-8 animate-fade-in">
          <Link
            href="/"
            className="text-white text-2xl font-semibold hover:text-yellow transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            href="/products"
            className="text-white text-2xl font-semibold hover:text-yellow transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Products
          </Link>
          <Link
            href="/about"
            className="text-white text-2xl font-semibold hover:text-yellow transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-white text-2xl font-semibold hover:text-yellow transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Contact
          </Link>
          <button
            onClick={toggleMobileMenu}
            className="absolute top-6 right-6 text-white text-3xl focus:outline-none"
            aria-label="Close menu"
          >
            &times;
          </button>
        </div>
      )}
    </header>
  );
};

export default Header; 