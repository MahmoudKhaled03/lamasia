"use client";

import { useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { orderService } from '@/lib/orderService';
import { eventService, EVENT_NAMES } from '@/lib/eventService';

type AdminLayoutProps = {
  children: ReactNode;
};

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    isLoading: true
  });
  
  useEffect(() => {
    setIsClient(true);
    
    // Check if admin is logged in
    const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (!isLoggedIn) {
      router.push('/admin');
      return;
    }
    
    // Load orders for stats
    loadOrderStats();
    
    // Subscribe to order updates
    const unsubscribe = eventService.subscribe(EVENT_NAMES.ORDERS_UPDATED, () => {
      console.log('Orders updated, refreshing stats...');
      loadOrderStats();
    });
    
    return () => {
      unsubscribe();
    };
  }, [router]);
  
  const loadOrderStats = async () => {
    try {
      setStats(prev => ({ ...prev, isLoading: true }));
      const allOrders = await orderService.getAllOrders();
      const orderStats = {
        total: allOrders.length,
        pending: allOrders.filter(order => order.status === 'pending').length,
        totalRevenue: allOrders.filter(order => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0)
      };
      setStats({
        totalOrders: orderStats.total,
        pendingOrders: orderStats.pending,
        totalRevenue: orderStats.totalRevenue,
        isLoading: false
      });
    } catch (error) {
      console.error('Error loading order stats:', error);
      setStats(prev => ({ ...prev, isLoading: false }));
    }
  };
  
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('adminLoggedIn');
      router.push('/admin');
    }
  };
  
  const isActive = (path: string) => {
    return pathname === path;
  };
  
  // Don't render content until we're on the client and can check auth
  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="p-4 rounded-lg bg-white shadow-md">
          <div className="flex items-center space-x-2">
            <svg className="animate-spin h-5 w-5 text-navy" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-navy text-white p-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-8 h-8 relative mr-2">
            <div className="absolute inset-0 rounded-full bg-white/10 flex items-center justify-center">
              <span className="text-yellow font-bold text-sm">LM</span>
            </div>
          </div>
          <span className="font-bold text-lg">La Masia Admin</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-white focus:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>
      
      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-navy text-white">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/admin/dashboard" 
                  className={`block py-2 px-4 rounded ${isActive('/admin/dashboard') ? 'bg-navy-800 text-yellow' : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link 
                  href="/admin/products" 
                  className={`block py-2 px-4 rounded ${isActive('/admin/products') ? 'bg-navy-800 text-yellow' : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Products
                </Link>
              </li>
              <li>
                <Link 
                  href="/admin/orders" 
                  className={`block py-2 px-4 rounded ${isActive('/admin/orders') ? 'bg-navy-800 text-yellow' : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Orders
                </Link>
              </li>
              <li className="pt-4 mt-4 border-t border-navy-700">
                <button 
                  onClick={handleLogout}
                  className="block w-full text-left py-2 px-4 rounded text-white hover:bg-navy-800 hover:text-yellow transition-colors"
                >
                  Logout
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}
      
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:block w-64 bg-navy text-white h-screen sticky top-0">
        <div className="p-5 border-b border-navy-700 flex items-center">
          <div className="w-10 h-10 relative mr-3">
            <div className="absolute inset-0 rounded-full bg-white/10 flex items-center justify-center">
              <span className="text-yellow font-bold">LM</span>
            </div>
          </div>
          <h1 className="text-xl font-bold">La Masia Admin</h1>
        </div>
        
        <div className="p-4 bg-navy-800/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">STATISTICS</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {stats.isLoading ? (
              <div className="flex justify-center items-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-yellow"></div>
              </div>
            ) : (
              <>
                <div className="p-2 bg-navy-800/50 rounded">
                  <div className="text-xs text-gray-400">Orders</div>
                  <div className="text-lg font-semibold">{stats.totalOrders}</div>
                </div>
                <div className="p-2 bg-navy-800/50 rounded">
                  <div className="text-xs text-gray-400">Pending</div>
                  <div className="text-lg font-semibold text-yellow">{stats.pendingOrders}</div>
                </div>
                <div className="p-2 bg-navy-800/50 rounded">
                  <div className="text-xs text-gray-400">Revenue</div>
                  <div className="text-lg font-semibold text-green-400">EGP {stats.totalRevenue.toFixed(2)}</div>
                </div>
              </>
            )}
          </div>
        </div>
        
        <nav className="p-4">
          <div className="text-sm text-gray-400 mb-2">MAIN MENU</div>
          <ul className="space-y-2">
            <li>
              <Link 
                href="/admin/dashboard" 
                className={`flex items-center py-2 px-4 rounded ${isActive('/admin/dashboard') 
                  ? 'bg-navy-800 text-yellow' 
                  : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
                Dashboard
              </Link>
            </li>
            <li>
              <Link 
                href="/admin/products" 
                className={`flex items-center py-2 px-4 rounded ${isActive('/admin/products') 
                  ? 'bg-navy-800 text-yellow' 
                  : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Products
              </Link>
            </li>
            <li>
              <Link 
                href="/admin/orders" 
                className={`flex items-center py-2 px-4 rounded ${isActive('/admin/orders') 
                  ? 'bg-navy-800 text-yellow' 
                  : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Orders
                {stats.pendingOrders > 0 && (
                  <span className="ml-auto bg-yellow text-navy text-xs font-bold px-2 py-0.5 rounded-full">
                    {stats.pendingOrders}
                  </span>
                )}
              </Link>
            </li>
            <li>
              <Link 
                href="/admin/shipping"
                className={`flex items-center py-2 px-4 rounded ${isActive('/admin/shipping') 
                  ? 'bg-navy-800 text-yellow' 
                  : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                </svg>
                Shipping
              </Link>
            </li>
            <li>
              <Link
                href="/admin/reviews"
                className={`flex items-center py-2 px-4 rounded ${isActive('/admin/reviews') 
                  ? 'bg-navy-800 text-yellow' 
                  : 'hover:bg-navy-800 hover:text-yellow'} transition-colors`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.539 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
                Reviews
              </Link>
            </li>
          </ul>
          
          <div className="text-sm text-gray-400 mt-6 mb-2">STORE</div>
        </nav>
        
        <div className="mt-auto p-4 border-t border-navy-700">
          <button 
            onClick={handleLogout}
            className="flex items-center py-2 px-4 rounded text-white hover:bg-navy-800 hover:text-yellow transition-colors w-full"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>
      
      {/* Main content */}
      <main className="flex-1 p-4 md:p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default AdminLayout; 