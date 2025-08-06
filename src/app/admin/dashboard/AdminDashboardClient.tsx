"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { productService } from '@/lib/dataService';
import { orderService } from '@/lib/orderService';
import { eventService, EVENT_NAMES } from '@/lib/eventService';

export default function AdminDashboardClient() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
    lowStockProducts: 0,
    topCategories: [] as {category: string, count: number}[]
  });
  
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Function to load statistics
  const loadStatistics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Fetch products directly from the API for the most up-to-date data
      const productsResponse = await fetch('/api/products', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Ensure we get fresh data each time
        cache: 'no-store'
      });
      
      if (!productsResponse.ok) {
        throw new Error(`Error fetching products: ${productsResponse.status}`);
      }
      
      const products = await productsResponse.json();
      
      // Load order stats using order service
      const allOrders = await orderService.getAllOrders();
      const orderStats = {
        total: allOrders.length,
        pending: allOrders.filter(order => order.status === 'pending').length,
        processing: allOrders.filter(order => order.status === 'processing').length,
        shipped: allOrders.filter(order => order.status === 'shipped').length,
        delivered: allOrders.filter(order => order.status === 'delivered').length,
        cancelled: allOrders.filter(order => order.status === 'cancelled').length,
        totalRevenue: allOrders.filter(order => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0)
      };
      
      // Calculate product categories from the fresh product data
      const categoryMap = new Map<string, number>();
      products.forEach((product: any) => {
        const category = product.category;
        categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
      });
      
      // Convert map to array and sort by count
      const topCategories = Array.from(categoryMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3); // Top 3 categories
      
      // Get recent orders
      const recent = allOrders
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
      
      setStats({
        totalProducts: products.length,
        totalOrders: orderStats.total,
        pendingOrders: orderStats.pending,
        processingOrders: orderStats.processing,
        shippedOrders: orderStats.shipped,
        deliveredOrders: orderStats.delivered,
        cancelledOrders: orderStats.cancelled,
        totalRevenue: orderStats.totalRevenue,
        lowStockProducts: products.filter((p: any) => p.stock < 10).length,
        topCategories
      });
      
      setRecentOrders(recent);
    } catch (error) {
      console.error('Error loading statistics:', error);
      setError(error instanceof Error ? error.message : 'Failed to load dashboard statistics. Please try refreshing the page.');
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // Load statistics when component mounts
    loadStatistics();
    
    // Subscribe to order and product updates
    const orderUnsubscribe = eventService.subscribe(EVENT_NAMES.ORDERS_UPDATED, () => {
      console.log('Orders updated, refreshing dashboard...');
      loadStatistics();
    });
    
    const productUnsubscribe = eventService.subscribe(EVENT_NAMES.PRODUCTS_UPDATED, () => {
      console.log('Products updated, refreshing dashboard...');
      loadStatistics();
    });
    
    // Cleanup subscriptions on component unmount
    return () => {
      orderUnsubscribe();
      productUnsubscribe();
    };
  }, []);
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };
  
  const getStatusBadgeClass = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-navy"></div>
            <p className="mt-2">Loading dashboard data...</p>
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
            onClick={() => loadStatistics()}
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
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-600">Welcome to your store administration panel</p>
      </div>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-500 mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Products</p>
              <p className="text-2xl font-bold">{stats.totalProducts}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-500 mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Orders</p>
              <p className="text-2xl font-bold">{stats.totalOrders}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-500 mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Pending Orders</p>
              <p className="text-2xl font-bold text-yellow-500">{stats.pendingOrders}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-indigo-100 text-indigo-500 mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-indigo-500">{formatCurrency(stats.totalRevenue)}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Order Status Breakdown */}
      <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
        <h2 className="text-lg font-semibold mb-4">Order Status Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          <div className="bg-yellow-50 p-3 rounded-lg text-center">
            <div className="text-yellow-600 font-bold text-xl">{stats.pendingOrders}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg text-center">
            <div className="text-blue-600 font-bold text-xl">{stats.processingOrders}</div>
            <div className="text-sm text-gray-500">Processing</div>
          </div>
          <div className="bg-indigo-50 p-3 rounded-lg text-center">
            <div className="text-indigo-600 font-bold text-xl">{stats.shippedOrders}</div>
            <div className="text-sm text-gray-500">Shipped</div>
          </div>
          <div className="bg-green-50 p-3 rounded-lg text-center">
            <div className="text-green-600 font-bold text-xl">{stats.deliveredOrders}</div>
            <div className="text-sm text-gray-500">Delivered</div>
          </div>
          <div className="bg-red-50 p-3 rounded-lg text-center">
            <div className="text-red-600 font-bold text-xl">{stats.cancelledOrders}</div>
            <div className="text-sm text-gray-500">Cancelled</div>
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <Link 
              href="/admin/products" 
              className="flex items-center p-4 bg-navy text-white rounded-lg hover:bg-navy/90 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Product
            </Link>
            
            <Link 
              href="/admin/orders" 
              className="flex items-center p-4 bg-navy text-white rounded-lg hover:bg-navy/90 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              View Orders
            </Link>
            
            <Link 
              href="/" 
              className="flex items-center p-4 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors"
              target="_blank"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              View Store
            </Link>
            <Link
              href="/admin/shipping"
              className="flex items-center p-4 bg-navy text-white rounded-lg hover:bg-navy/90 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
              </svg>
              Manage Shipping
            </Link>
            
            <button 
              onClick={() => {
                localStorage.removeItem('adminLoggedIn');
                window.location.href = '/admin';
              }}
              className="flex items-center p-4 bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Top Categories</h2>
          <div className="space-y-4">
            {stats.topCategories.length > 0 ? (
              stats.topCategories.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="capitalize">{category.category}</div>
                  <div className="text-sm px-2 py-1 bg-navy text-white rounded-full">{category.count} products</div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No categories found</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Recent Orders */}
      <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
          <Link href="/admin/orders" className="text-navy hover:underline text-sm">
            View All
          </Link>
        </div>
        
        {recentOrders.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link href={`/admin/orders/${order.id}`} className="text-navy hover:underline">
                        {order.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order.customer?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
} 