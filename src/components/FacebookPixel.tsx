'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Clarity from '@microsoft/clarity'

export default function FacebookPixel() {
  const pathname = usePathname();

  // Track initial page load
  useEffect(() => {
    if (typeof (window as any).fbq === 'function') {
      (window as any).fbq('track', 'PageView');
    }
  }, []);

  // Track client-side route changes
  useEffect(() => {
    if (typeof (window as any).fbq === 'function') {
      (window as any).fbq('track', 'PageView');
    }
  }, [pathname]);

  return null;
}
