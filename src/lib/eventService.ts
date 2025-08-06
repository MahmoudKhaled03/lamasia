/**
 * Simple event service to handle cross-component communication
 * This allows components to subscribe to data changes and react accordingly
 */

type EventHandler = () => void;

export const EVENT_NAMES = {
  ORDERS_UPDATED: 'orders-updated',
  PRODUCTS_UPDATED: 'products-updated',
  CART_UPDATED: 'cart-updated'
};

// Simple event service for publishing and subscribing to events
export const eventService = {
  subscribers: new Map<string, EventHandler[]>(),

  // Subscribe to an event
  subscribe(eventName: string, handler: EventHandler): () => void {
    if (!this.subscribers.has(eventName)) {
      this.subscribers.set(eventName, []);
    }
    
    this.subscribers.get(eventName)!.push(handler);
    
    // Return an unsubscribe function
    return () => {
      const handlers = this.subscribers.get(eventName);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index !== -1) {
          handlers.splice(index, 1);
        }
      }
    };
  },

  // Publish an event to all subscribers
  publish(eventName: string): void {
    const handlers = this.subscribers.get(eventName);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler();
        } catch (error) {
          console.error(`Error in event handler for ${eventName}:`, error);
        }
      });
    }
  }
}; 