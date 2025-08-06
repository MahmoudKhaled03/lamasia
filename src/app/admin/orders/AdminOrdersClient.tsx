"use client";

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import AdminOrders from '@/components/AdminOrders';
import { orderService } from '@/lib/orderService';
import { eventService, EVENT_NAMES } from '@/lib/eventService';

export default function AdminOrdersClient() {
  const [orderStats, setOrderStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    shipped: 0, 
    delivered: 0,
    cancelled: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Function to load order stats
  const loadOrderStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const stats = await orderService.getOrderStats();
      setOrderStats(stats);
    } catch (error) {
      console.error('Error loading order stats:', error);
      setError('Failed to load order statistics. Please try refreshing the page.');
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // Load order stats when component mounts
    loadOrderStats();
    
    // Subscribe to order updates
    const unsubscribe = eventService.subscribe(EVENT_NAMES.ORDERS_UPDATED, () => {
      console.log('Orders updated, refreshing stats...');
      loadOrderStats();
    });
    
    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, []);
  
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="spinner-border text-navy" role="status">
              <span className="sr-only">Loading...</span>
            </div>
            <p className="mt-2">Loading order data...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }
  
  if (error) {
    return (
      <AdminLayout>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-2 bg-red-200 hover:bg-red-300 text-red-700 font-bold py-1 px-2 rounded text-sm"
          >
            Retry
          </button>
        </div>
      </AdminLayout>
    );
  }
  
  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Order Management</h1>
        <p className="text-gray-600">Manage and process customer orders ({orderStats.total} total)</p>
      </div>
      
      {/* Order Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-500">Pending</div>
          <div className="text-2xl font-semibold text-yellow-600">{orderStats.pending}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-500">Processing</div>
          <div className="text-2xl font-semibold text-blue-600">{orderStats.processing}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-500">Shipped</div>
          <div className="text-2xl font-semibold text-indigo-600">{orderStats.shipped}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-500">Delivered</div>
          <div className="text-2xl font-semibold text-green-600">{orderStats.delivered}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-500">Cancelled</div>
          <div className="text-2xl font-semibold text-red-600">{orderStats.cancelled}</div>
        </div>
      </div>
      
      <AdminOrders />
    </AdminLayout>
  );
} 