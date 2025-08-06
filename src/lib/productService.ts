import { Product } from '@/types';

// API service for products
export const productService = {
  // Fetch all products
  getAllProducts: async (): Promise<Product[]> => {
    try {
      const response = await fetch('/api/products', { 
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Ensure we get fresh data each time
        cache: 'no-store'
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch products:', error);
      return [];
    }
  },
  
  // Get a specific product by ID
  getProductById: async (id: string): Promise<Product | null> => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store'
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Failed to fetch product ${id}:`, error);
      return null;
    }
  },
  
  // Create a new product
  createProduct: async (product: Omit<Product, 'id'>): Promise<Product | null> => {
    try {
      // Generate a new ID for the product
      const newProduct = {
        ...product,
        id: `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      };
      
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newProduct)
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Failed to create product:', error);
      return null;
    }
  },
  
  // Update an existing product
  updateProduct: async (product: Product): Promise<Product | null> => {
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(product)
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Failed to update product ${product.id}:`, error);
      return null;
    }
  },
  
  // Delete a product
  deleteProduct: async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error(`Failed to delete product ${id}:`, error);
      return false;
    }
  },
  
  // Seed the database with initial products
  seedProducts: async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/products/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok && response.status !== 200) {
        throw new Error(`Error: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('Failed to seed products:', error);
      return false;
    }
  }
}; 