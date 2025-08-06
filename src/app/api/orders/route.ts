import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { DEFAULT_SHIPPING_COSTS } from '@/lib/data';

// Path to our JSON files that serve as our database
const productsFilePath = path.join(process.cwd(), 'data', 'products.json');
const ordersFilePath = path.join(process.cwd(), 'data', 'orders.json');
const shippingFilePath = path.join(process.cwd(), 'data', 'shipping.json');

// Helper to ensure the data directory exists
const ensureDataDirectoryExists = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Helper to read shipping costs from file
const readShippingFromFile = (): Record<string, number> => {
  try {
    if (!fs.existsSync(shippingFilePath)) {
      return DEFAULT_SHIPPING_COSTS;
    }
    const fileContent = fs.readFileSync(shippingFilePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error reading shipping costs:', error);
    return DEFAULT_SHIPPING_COSTS;
  }
};

// Helper to read products from JSON file
const readProductsFromFile = (): any[] => {
  if (!fs.existsSync(productsFilePath)) {
    return [];
  }
  
  const fileContent = fs.readFileSync(productsFilePath, 'utf-8');
  return JSON.parse(fileContent);
};

// Helper to write products to JSON file
const writeProductsToFile = (products: any[]) => {
  ensureDataDirectoryExists();
  fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2), 'utf-8');
};

// Helper to read orders from JSON file
const readOrdersFromFile = (): any[] => {
  ensureDataDirectoryExists();
  
  if (!fs.existsSync(ordersFilePath)) {
    // If file doesn't exist yet, create an empty array
    fs.writeFileSync(ordersFilePath, JSON.stringify([]), 'utf-8');
    return [];
  }
  
  const fileContent = fs.readFileSync(ordersFilePath, 'utf-8');
  return JSON.parse(fileContent);
};

// Helper to write orders to JSON file
const writeOrderToFile = (order: any) => {
  ensureDataDirectoryExists();
  
  const orders = readOrdersFromFile();
  orders.push(order);
  
  fs.writeFileSync(ordersFilePath, JSON.stringify(orders, null, 2), 'utf-8');
};

// Helper function to validate phone number format
function isValidPhoneNumber(phone: string): boolean {
  // Validate Egyptian phone numbers (exactly 11 digits)
  const digitsOnly = phone.replace(/[^\d]/g, '');
  return digitsOnly.length === 11;
}

// Helper to validate Egyptian governorate
function isValidGovernorate(governorate: string): boolean {
  return Object.keys(DEFAULT_SHIPPING_COSTS).includes(governorate);
}

// Helper to decrease product stock
function decreaseProductStock(productId: string, size: string, quantity: number): boolean {
  const products = readProductsFromFile();
  const productIndex = products.findIndex((p: any) => p.id === productId);
  
  if (productIndex === -1) return false;
  
  const product = products[productIndex];
  
  // Initialize sizesStock if it doesn't exist
  if (!product.sizesStock) {
    product.sizesStock = {};
  }
  
  // Check if size exists and has enough stock
  if (!product.sizesStock[size] || product.sizesStock[size] < quantity) {
    return false;
  }
  
  // Decrease stock
  product.sizesStock[size] -= quantity;
  
  // Update product's inStock status based on remaining stock
  const hasStock = Object.values(product.sizesStock).some((stock: any) => stock > 0);
  product.inStock = hasStock;
  
  // Update product in the array
  products[productIndex] = product;
  
  // Write updated products back to file
  writeProductsToFile(products);
  
  return true;
}

export async function POST(req: NextRequest) {
  try {
    // Parse the request
    const data = await req.json();
    
    // Validate required fields
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }
    
    // Validate customer object
    if (!data.customer) {
      return NextResponse.json(
        { success: false, error: 'Customer information is missing' },
        { status: 400 }
      );
    }
    
    // Detailed customer validation against the expected structure
    const requiredCustomerFields = ['name', 'phone', 'address', 'city', 'country'];
    const missingCustomerFields = [];
    
    for (const field of requiredCustomerFields) {
      if (!data.customer[field] || 
          typeof data.customer[field] !== 'string' || 
          !data.customer[field].trim()) {
        missingCustomerFields.push(field);
      }
    }
    
    if (missingCustomerFields.length > 0) {
      return NextResponse.json(
        { success: false, error: `Customer information is incomplete: missing ${missingCustomerFields.join(', ')}` },
        { status: 400 }
      );
    }
    
    // Validate phone number format
    if (!isValidPhoneNumber(data.customer.phone)) {
      return NextResponse.json(
        { success: false, error: 'يجب أن يكون رقم الهاتف 11 رقم' },
        { status: 400 }
      );
    }
    
    // Check for optional phone2 field
    if (data.customer.phone2 && !isValidPhoneNumber(data.customer.phone2)) {
      return NextResponse.json(
        { success: false, error: 'يجب أن يكون رقم الهاتف الثانوي 11 رقم' },
        { status: 400 }
      );
    }
    
    // For Egypt, validate the governorate and shipping cost
    if (data.customer.country === 'Egypt') {
      if (!isValidGovernorate(data.customer.city)) {
        return NextResponse.json(
          { success: false, error: 'Please select a valid Egyptian governorate' },
          { status: 400 }
        );
      }
      
      // Get shipping costs from file or use defaults
      const shippingCosts = readShippingFromFile();
      const expectedShipping = shippingCosts[data.customer.city] ?? DEFAULT_SHIPPING_COSTS[data.customer.city] ?? 0;
      
      if (typeof data.shipping !== 'number' || data.shipping !== expectedShipping) {
        data.shipping = expectedShipping; // Correct the shipping cost
        data.total = data.subtotal + expectedShipping; // Recalculate total
      }
    }
    
    // Validate item data
    const invalidItems = [];
    for (const [index, item] of data.items.entries()) {
      const itemIssues = [];
      
      if (!item.productId) itemIssues.push('productId');
      if (!item.name) itemIssues.push('name');
      if (typeof item.price !== 'number' || isNaN(item.price) || item.price < 0) itemIssues.push('price');
      if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) itemIssues.push('quantity');
      if (!item.size) itemIssues.push('size');
      
      if (itemIssues.length > 0) {
        invalidItems.push({ index, issues: itemIssues });
      }
    }
    
    if (invalidItems.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'One or more items have invalid data',
          details: invalidItems
        },
        { status: 400 }
      );
    }
    
    // Check if products exist and have enough stock
    const products = readProductsFromFile();
    
    for (const item of data.items) {
      const product = products.find(p => p.id === item.productId);
      
      if (!product) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Product not found: ${item.name}`,
            productId: item.productId
          },
          { status: 400 }
        );
      }
      
      // Check if the size exists and has enough stock
      if (!product.sizesStock || !product.sizesStock[item.size] || product.sizesStock[item.size] < item.quantity) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Insufficient stock for ${item.name} in size ${item.size}`,
            product: item.name,
            size: item.size,
            requestedQuantity: item.quantity,
            availableStock: (product.sizesStock && product.sizesStock[item.size]) || 0
          },
          { status: 400 }
        );
      }
    }
    
    // Generate an order ID
    const orderId = `order-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Create the order
    const order = {
      id: orderId,
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    // Save the order
    writeOrderToFile(order);
    
    // Decrease stock for each ordered item
    for (const item of data.items) {
      decreaseProductStock(item.productId, item.size, item.quantity);
    }
    
    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      orderId
    });
  } catch (error) {
    console.error('Error creating order:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create order'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const orders = readOrdersFromFile();
    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error getting orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
} 