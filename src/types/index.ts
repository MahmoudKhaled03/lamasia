export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  sizeChart?: string;
  sizes: string[];
  sizesStock: Record<string, number>; // Map of size to stock quantity
  category: string;
  order?: number;
  inStock: boolean;
};

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
};

export type Order = {
  id: string;
  items: OrderItem[];
  customer: {
    name: string;
    phone: string;
    phone2?: string;
    address: string;
    city?: string;
    postalCode?: string;
    country?: string;
    fullAddress?: string;
  };
  total: number;
  subtotal?: number;
  shipping?: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  paymentMethod?: 'card' | 'paypal' | 'cash';
}; 