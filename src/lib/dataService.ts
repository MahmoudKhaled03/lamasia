import { Order, Product } from '@/types';
import { STORAGE_KEYS } from './constants';
import { eventService, EVENT_NAMES } from './eventService';
import { syncedProducts } from './syncedProducts';

/**
 * Data service for centralized data operations
 * This provides a consistent interface for accessing and manipulating data
 * via API endpoints
 */

// Adapter function to convert DB orders to frontend Order type
const adaptOrderFromDB = (dbOrder: any): Order => {
  return {
    id: dbOrder.id,
    items: dbOrder.items.map((item: any) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      size: item.size || 'N/A',
      quantity: item.quantity
    })),
    customer: {
      name: dbOrder.customer.name,
      phone: dbOrder.customer.phone,
      address: dbOrder.customer.address,
      city: dbOrder.customer.city || '',
      postalCode: dbOrder.customer.postalCode || '',
      country: dbOrder.customer.country || 'Spain',
      fullAddress: dbOrder.customer.fullAddress || dbOrder.customer.address
    },
    subtotal: dbOrder.subtotal,
    shipping: dbOrder.shipping,
    total: dbOrder.total,
    status: dbOrder.status,
    createdAt: dbOrder.createdAt,
    paymentMethod: dbOrder.paymentMethod
  };
};

// Debug flag
const DEBUG = true;

// Debug logger
function debugLog(message: string, data?: any) {
  if (DEBUG) {
    console.log(`[DATA-SERVICE-DEBUG] ${message}`);
    if (data) {
      console.log(JSON.stringify(data, null, 2));
    }
  }
}

// Order operations
export const orderService = {
  getAllOrders: async function(): Promise<Order[]> {
    try {
      // Fetch from API
      const response = await fetch('/api/orders');
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      if (!data.success || !Array.isArray(data.orders)) {
        throw new Error('Invalid response format');
      }
      
      return data.orders.map(adaptOrderFromDB);
    } catch (error) {
      console.error('Error loading orders:', error);
      return [];
    }
  },
  
  getOrderById: async function(orderId: string): Promise<Order | null> {
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      if (!data.success || !data.order) {
        throw new Error('Order not found or invalid response');
      }
      
      return adaptOrderFromDB(data.order);
    } catch (error) {
      console.error(`Error getting order ${orderId}:`, error);
      return null;
    }
  },
  
  createOrder: async (orderData: any) => {
    debugLog('Create order called', {
      items: orderData.items?.length,
      customer: orderData.customer ? {
        name: orderData.customer.name,
        phone: orderData.customer.phone?.length
      } : null,
      totals: {
        subtotal: orderData.subtotal,
        shipping: orderData.shipping,
        total: orderData.total
      }
    });
    
    try {
      // Format check for customer phone
      if (orderData.customer && orderData.customer.phone) {
        debugLog('Checking phone format', { phone: orderData.customer.phone });
        // Use the same phone validation as the API
        const digitsOnly = orderData.customer.phone.replace(/[^\d]/g, '');
        const isValid = digitsOnly.length >= 8 && digitsOnly.length <= 15;
        
        if (!isValid) {
          throw new Error('Phone number format is invalid');
        }
      }
      
      // Validate items
      if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
        throw new Error('Order must have at least one item');
      }
      
      // Validate each item
      orderData.items.forEach((item: any, index: number) => {
        if (!item.productId || !item.name || typeof item.price !== 'number' || !item.quantity) {
          throw new Error(`Item at index ${index} is missing required fields`);
        }
      });

      // Verify product IDs exist before submitting order
      const productIds = orderData.items.map((item: any) => item.productId);
      debugLog('Verifying product IDs exist before submitting', { productIds });

      // Fetch products to verify they exist
      const productVerificationResponse = await fetch('/api/products/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productIds }),
      });

      if (!productVerificationResponse.ok) {
        throw new Error('Failed to verify product IDs');
      }

      const verificationResult = await productVerificationResponse.json();
      if (!verificationResult.success) {
        throw new Error(verificationResult.error || 'Failed to verify products');
      }

      if (verificationResult.missingProductIds && verificationResult.missingProductIds.length > 0) {
        throw new Error(`Some products in your cart no longer exist: ${verificationResult.missingProductIds.join(', ')}`);
      }

      debugLog('All product IDs verified, proceeding with order creation');
      
      debugLog('Creating fetch request to /api/orders');
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      // Log response status for debugging
      debugLog('Order API response received', { 
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });
      
      if (!response.ok) {
        debugLog('API response not OK', { 
          status: response.status, 
          statusText: response.statusText 
        });
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      // Get the result
      const responseText = await response.text();
      debugLog('Response text received', { text: responseText });
      
      let result;
      try {
        result = JSON.parse(responseText);
        debugLog('Response parsed successfully', result);
      } catch (parseError) {
        debugLog('Failed to parse JSON response', { error: parseError, text: responseText });
        throw new Error('Invalid JSON response from server');
      }
      
      if (!result.success) {
        debugLog('API returned success: false', { error: result.error });
        throw new Error(result.error || 'Failed to create order');
      }
      
      // Publish event to notify subscribers that orders have been updated
      debugLog('Publishing order updated event');
      eventService.publish(EVENT_NAMES.ORDERS_UPDATED);
      
      debugLog('Order created successfully', { orderId: result.orderId });
      return { id: result.orderId };
    } catch (error: any) {
      // Convert any error to a more readable format
      debugLog('Order creation failed', { 
        error: error.message,
        name: error.name,
        stack: error.stack
      });
      
      // Enhanced error reporting
      if (error.message && typeof error.message === 'string') {
        throw error; // Preserve the original error message
      } else if (error instanceof Response) {
        throw new Error(`Network error: ${error.status} ${error.statusText}`);
      } else {
        throw new Error('An unexpected error occurred during order creation');
      }
    }
  },
  
  updateOrderStatus: async function(orderId: string, status: Order['status']): Promise<Order | null> {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      if (!data.success || !data.order) {
        throw new Error('Failed to update order status');
      }
      
      // Publish event to notify subscribers
      eventService.publish(EVENT_NAMES.ORDERS_UPDATED);
      
      return adaptOrderFromDB(data.order);
    } catch (error) {
      console.error(`Error updating order ${orderId}:`, error);
      return null;
    }
  },
  
  getOrderStats: async function() {
    try {
      const orders = await orderService.getAllOrders();
      
      return {
        total: orders.length,
        pending: orders.filter(order => order.status === 'pending').length,
        processing: orders.filter(order => order.status === 'processing').length,
        shipped: orders.filter(order => order.status === 'shipped').length,
        delivered: orders.filter(order => order.status === 'delivered').length,
        cancelled: orders.filter(order => order.status === 'cancelled').length,
        totalRevenue: orders.reduce((sum, order) => sum + order.total, 0)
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
  },
  
  // For testing purposes
  _debug_addTestOrder: async function() {
    const testOrder = {
      items: [
        {
          productId: 'test-product',
          name: 'Test Product',
          price: 29.99,
          image: '/images/default.jpg',
          size: 'M',
          quantity: 1
        }
      ],
      customer: {
        name: 'Test Customer',
        phone: '+34 123 456 789',
        address: 'Test Address',
        city: 'Barcelona',
        postalCode: '08001',
        country: 'Spain',
        fullAddress: 'Test Address, Barcelona, 08001, Spain'
      },
      subtotal: 29.99,
      shipping: 5.99,
      total: 35.98,
      paymentMethod: 'card' as 'card' | 'paypal'
    };
    
    return orderService.createOrder(testOrder);
  }
};

// Product operations
export const productService = {
  // Cache for products
  _cachedProducts: null as Product[] | null,

  // Reset cache when products are updated
  _resetCache: () => {
    productService._cachedProducts = null;
  },

  getAllProducts: (): Product[] => {
    try {
      // If we have cached products, return them
      if (productService._cachedProducts !== null) {
        return productService._cachedProducts;
      }

      // Priority: localStorage > syncedProducts > defaultProducts
      const savedProducts = localStorage.getItem(STORAGE_KEYS.ADMIN_PRODUCTS);
      
      if (savedProducts) {
        try {
          const parsedProducts = JSON.parse(savedProducts) as Product[];
          productService._cachedProducts = parsedProducts;
          return parsedProducts;
        } catch (error) {
          console.error('Error parsing saved products:', error);
          productService._cachedProducts = hydratedSyncedProducts;
          return hydratedSyncedProducts;
        }
      }
      
      productService._cachedProducts = hydratedSyncedProducts;
      return hydratedSyncedProducts;
    } catch (error) {
      console.error('Error loading products:', error);
      return hydratedSyncedProducts;
    }
  },
  
  getProductById: (productId: string): Product | null => {
    try {
      // Check localStorage first, then synced products
      const products = productService.getAllProducts();
      const product = products.find(product => product.id === productId);
      
      if (product) {
        return product;
      }
      
      // If not found in primary source, check synced products directly as fallback
      return hydratedSyncedProducts.find(product => product.id === productId) || null;
    } catch (error) {
      console.error(`Error getting product ${productId}:`, error);
      return null;
    }
  },
  
  getProductCategories: () => {
    try {
      const products = productService.getAllProducts();
      const categoryMap = new Map<string, number>();
      
      products.forEach(product => {
        const count = categoryMap.get(product.category) || 0;
        categoryMap.set(product.category, count + 1);
      });
      
      return Array.from(categoryMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);
    } catch (error) {
      console.error('Error getting product categories:', error);
      return [];
    }
  }
};

// Subscribe to product updates event
eventService.subscribe(EVENT_NAMES.PRODUCTS_UPDATED, () => {
  console.log('Products updated, resetting cache...');
  productService._resetCache();
});

// Hydrate syncedProducts to include sizesStock for each product
const hydratedSyncedProducts: Product[] = syncedProducts.map(p => ({
  ...p,
  sizesStock: p.sizes.reduce((acc, size) => { acc[size] = 0; return acc; }, {} as Record<string, number>)
})); 