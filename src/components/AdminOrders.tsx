"use client";

import { useState, useEffect } from 'react';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { orderService } from '@/lib/orderService';
import { eventService, EVENT_NAMES } from '@/lib/eventService';

const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<Order['status'] | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusUpdateSuccess, setStatusUpdateSuccess] = useState('');
  
  useEffect(() => {
    // Load orders using the data service
    setIsLoading(true);
    loadOrders();
    
    // Subscribe to order updates
    const unsubscribe = eventService.subscribe(EVENT_NAMES.ORDERS_UPDATED, () => {
      console.log('Orders updated, reloading...');
      loadOrders();
    });
    
    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, []);
  
  const loadOrders = async () => {
    try {
      const allOrders = await orderService.getAllOrders();
      setOrders(allOrders);
      setFilteredOrders(allOrders);
      
      // If viewing an order, refresh its data
      if (viewingOrder) {
        const updatedOrder = allOrders.find(o => o.id === viewingOrder.id);
        if (updatedOrder) {
          setViewingOrder(updatedOrder);
        }
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Filter orders when filter or search changes
  useEffect(() => {
    if (orders.length === 0) return;
    
    let result = [...orders];
    
    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(order => order.status === statusFilter);
    }
    
    // Apply search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(order => 
        order.id.toLowerCase().includes(query) ||
        (order.customer?.name?.toLowerCase().includes(query) ?? false) ||
        (order.customer?.phone?.toLowerCase().includes(query) ?? false) ||
        (order.customer?.fullAddress?.toLowerCase().includes(query) ?? false) ||
        (order.customer?.address?.toLowerCase().includes(query) ?? false) ||
        (order.customer?.city?.toLowerCase().includes(query) ?? false) ||
        (order.customer?.postalCode?.toLowerCase().includes(query) ?? false)
      );
    }
    
    // Sort by date (newest first)
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    setFilteredOrders(result);
  }, [orders, statusFilter, searchQuery]);
  
  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
      // Update order using the data service
      const updatedOrder = await orderService.updateOrderStatus(orderId, newStatus);
      
      if (updatedOrder) {
        // Refresh orders list
        await loadOrders();
        
        // If we're viewing the order, update its state too
        if (viewingOrder && viewingOrder.id === orderId) {
          setViewingOrder(updatedOrder);
        }
        
        // Show success message
        setStatusUpdateSuccess(`Order status updated to ${newStatus}`);
        setTimeout(() => {
          setStatusUpdateSuccess('');
        }, 3000);
      } else {
        throw new Error(`Failed to update order ${orderId}`);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status. Please try again.');
    }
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
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };
  
  if (isLoading) {
    return <div className="text-center py-8">Loading orders...</div>;
  }
  
  if (viewingOrder) {
    return (
      <div>
        <button 
          onClick={() => setViewingOrder(null)} 
          className="mb-4 text-navy hover:underline flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Orders
        </button>
        
        {statusUpdateSuccess && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {statusUpdateSuccess}
          </div>
        )}
        
        <div className="bg-white border rounded-lg overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Order {viewingOrder.id}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(viewingOrder.status)}`}>
                {viewingOrder.status.charAt(0).toUpperCase() + viewingOrder.status.slice(1)}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">Placed on {formatDate(viewingOrder.createdAt)}</p>
          </div>
          
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-2">Customer Information</h3>
            <div className="bg-gray-50 p-3 rounded">
              <p className="mb-1"><span className="font-medium">Name:</span> {viewingOrder.customer?.name ?? 'N/A'}</p>
              <p className="mb-1"><span className="font-medium">Phone:</span> {viewingOrder.customer?.phone ?? 'N/A'}</p>
              
              {/* Display second phone number if available */}
              {viewingOrder.customer?.phone2 && (
                <p className="mb-1">
                  <span className="font-medium">Alternative Phone:</span>{' '}
                  {viewingOrder.customer.phone2}
                </p>
              )}
              
              <p className="mb-1"><span className="font-medium">Address:</span> {viewingOrder.customer?.address ?? 'N/A'}</p>
              <p className="mb-1"><span className="font-medium">City/Governorate:</span> {viewingOrder.customer?.city ?? 'N/A'}</p>
              <p className="mb-1"><span className="font-medium">Postal Code:</span> {viewingOrder.customer?.postalCode ?? 'N/A'}</p>
              <p className="mb-1"><span className="font-medium">Country:</span> {viewingOrder.customer?.country ?? 'N/A'}</p>
              <p className="mt-2">
                <span className="font-medium">Payment Method:</span>{' '}
                {viewingOrder.paymentMethod === 'cash' ? 'Cash on Delivery' : viewingOrder.paymentMethod?.toUpperCase() ?? 'N/A'}
              </p>
            </div>
          </div>
          
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-3">Order Items</h3>
            <div className="bg-gray-50 rounded divide-y divide-gray-200">
              {(viewingOrder.items ?? []).map((item, index) => (
                <div key={`${item.productId}-${index}`} className="p-3 flex items-start">
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">Size: {item.size || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{formatCurrency(item.price)} x {item.quantity}</p>
                    <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-4 border-t bg-gray-50">
            <div className="flex justify-between mb-2">
              <span>Subtotal:</span>
              <span>{formatCurrency(typeof viewingOrder.subtotal === 'number' ? viewingOrder.subtotal : (typeof viewingOrder.total === 'number' ? viewingOrder.total - (viewingOrder.shipping || 5.99) : 0))}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Shipping:</span>
              <span>{formatCurrency(typeof viewingOrder.shipping === 'number' ? viewingOrder.shipping : 5.99)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>Total:</span>
              <span>{formatCurrency(typeof viewingOrder.total === 'number' ? viewingOrder.total : 0)}</span>
            </div>
          </div>
          
          <div className="p-4 border-t">
            <h3 className="font-semibold mb-3">Update Status</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(viewingOrder.id, status as Order['status'])}
                  className={`px-3 py-2 rounded text-sm font-medium ${
                    viewingOrder.status === status 
                      ? 'bg-navy text-white' 
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // If no orders found and no filters applied
  if (orders.length === 0 && statusFilter === 'all' && searchQuery === '') {
    return <div className="text-center py-8 text-gray-500">No orders found yet.</div>;
  }
  
  return (
    <div>
      <div className="mb-6 bg-white rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-4">Order Management</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Orders
            </label>
            <input
              type="text"
              id="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order ID, customer name, phone..."
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div className="md:w-48">
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as Order['status'] | 'all')}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>
      
      {filteredOrders.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-lg">
          <p className="text-gray-500">No orders match your filters.</p>
          <button 
            onClick={() => {
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="mt-2 text-navy hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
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
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-navy">{order.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">{order.customer?.name ?? 'N/A'}</div>
                      <div className="text-sm text-gray-500">{order.customer?.phone ?? 'N/A'}</div>
                      <div className="text-xs text-gray-500">{order.customer?.city ?? 'N/A'}, {order.customer?.country ?? 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium">{formatCurrency(typeof order.total === 'number' ? order.total : 0)}</div>
                      <div className="text-xs text-gray-500">{order.items?.length ?? 0} items</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => setViewingOrder(order)}
                        className="text-navy hover:text-navy/70"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders; 