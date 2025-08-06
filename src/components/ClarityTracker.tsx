'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function ClarityTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof (window as any).clarity === 'function') {
      (window as any).clarity('set', 'page', pathname)
      (window as any).clarity('restart')
    }
  }, [pathname])

  return null;
}
