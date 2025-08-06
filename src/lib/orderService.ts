import { Order } from '@/types';
import { eventService, EVENT_NAMES } from './eventService';

// Function to fetch orders from the API
export const orderService = {
  getAllOrders: async (): Promise<Order[]> => {
    try {
      const response = await fetch('/api/orders');
      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  },

  getOrderById: async (orderId: string): Promise<Order | null> => {
    try {
      const orders = await orderService.getAllOrders();
      return orders.find(order => order.id === orderId) || null;
    } catch (error) {
      console.error(`Error getting order ${orderId}:`, error);
      return null;
    }
  },

  updateOrderStatus: async (orderId: string, status: Order['status']): Promise<Order | null> => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update order: ${response.status}`);
      }
      
      const result = await response.json();
      
      // Notify subscribers that orders have been updated
      eventService.publish(EVENT_NAMES.ORDERS_UPDATED);
      
      return result;
    } catch (error) {
      console.error(`Error updating order ${orderId}:`, error);
      return null;
    }
  },

  getOrderStats: async () => {
    try {
      const orders = await orderService.getAllOrders();
      
      return {
        total: orders.length,
        pending: orders.filter(order => order.status === 'pending').length,
        processing: orders.filter(order => order.status === 'processing').length,
        shipped: orders.filter(order => order.status === 'shipped').length,
        delivered: orders.filter(order => order.status === 'delivered').length,
        cancelled: orders.filter(order => order.status === 'cancelled').length,
        totalRevenue: orders.filter(order => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0)
      };
    } catch (error) {
      console.error('Error getting order stats:', error);
      return {
        total: 0,
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
        totalRevenue: 0
      };
    }
  }
}; 