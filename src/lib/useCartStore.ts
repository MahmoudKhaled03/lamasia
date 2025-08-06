import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { OrderItem, Product } from '@/types';

export interface CartItem extends OrderItem {
  id: string; // For identification in the cart (productId + size combination)
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, size: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product: Product, size: string, quantity: number) => {
        const { items } = get();
        const newItems: CartItem[] = [];
        for (let i = 0; i < quantity; i++) {
          const newItem: CartItem = {
            // Unique id per unit
            id: `${product.id}-${size}-${Date.now()}-${Math.random()}`,
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0],
            size,
            quantity: 1,
          };
          newItems.push(newItem);
        }
        set({ items: [...items, ...newItems] });
      },
      
      removeItem: (itemId: string) => {
        const { items } = get();
        set({ items: items.filter((item: CartItem) => item.id !== itemId) });
      },
      
      updateQuantity: (itemId: string, quantity: number) => {
        const { items } = get();
        const updatedItems = items.map((item: CartItem) => 
          item.id === itemId ? { ...item, quantity } : item
        );
        set({ items: updatedItems });
      },
      
      clearCart: () => {
        set({ items: [] });
      },
      
      getTotalItems: () => {
        const { items } = get();
        return items.reduce((total: number, item: CartItem) => total + item.quantity, 0);
      },
      
      getSubtotal: () => {
        const { items } = get();
        return items.reduce((total: number, item: CartItem) => total + (item.price * item.quantity), 0);
      }
    }),
    {
      name: 'la-masia-cart',
    }
  )
); 