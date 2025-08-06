import { DEFAULT_SHIPPING_COSTS } from './data';

let cachedShippingCosts: { [key: string]: number | null } | null = null;

export const shippingService = {
  getShippingCosts: async function() {
    if (cachedShippingCosts) {
      return cachedShippingCosts;
    }

    try {
      const response = await fetch('/api/shipping');
      const data = await response.json();
      if (data.success) {
        cachedShippingCosts = data.data;
        return data.data;
      }
    } catch (error) {
      console.error('Error fetching shipping costs:', error);
    }

    // Return default costs if API call fails
    return DEFAULT_SHIPPING_COSTS;
  },

  clearCache: function() {
    cachedShippingCosts = null;
  },

  getShippingCost: async function(governorate: string): Promise<number> {
    const costs = await this.getShippingCosts();
    return costs[governorate] ?? DEFAULT_SHIPPING_COSTS[governorate] ?? 0;
  }
}; 