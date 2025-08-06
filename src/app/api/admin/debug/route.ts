import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const productsFilePath = path.join(process.cwd(), 'data', 'products.json');
const ordersFilePath = path.join(process.cwd(), 'data', 'orders.json');

// Helper to read JSON file
function readJsonFile<T>(filePath: string): T {
  if (!fs.existsSync(filePath)) return [] as unknown as T;
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content) as T;
}

// Helper to write JSON file
function writeJsonFile<T>(filePath: string, data: T) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

const getDbStats = async () => {
  const products = readJsonFile<any[]>(productsFilePath);
  const orders = readJsonFile<any[]>(ordersFilePath);
  const productCount = products.length;
  const orderCount = orders.length;
  const orderItemCount = orders.reduce((sum, o) => sum + (o.items?.length || 0), 0);
  const customerPhones = new Set(orders.map(o => o.customer.phone));
  const customerCount = customerPhones.size;
  return {
    success: true,
    stats: { productCount, customerCount, orderCount, orderItemCount }
  };
};

const getDetailedDbContents = async () => {
  const products = readJsonFile<any[]>(productsFilePath).slice(0, 5);
  const orders = readJsonFile<any[]>(ordersFilePath).slice(0, 5);
  return {
    success: true,
    samples: { products, orders }
  };
};

const testOrderCreation = async () => {
  const products = readJsonFile<any[]>(productsFilePath);
  const orders = readJsonFile<any[]>(ordersFilePath);
  if (products.length === 0) {
    return { success: false, error: 'No products found in database' };
  }
  const product = products[0];
  const testCustomer = {
    name: 'Debug Test Customer',
    phone: '+1234567899',
    address: 'Debug Test Address',
    city: 'Debug City',
    postalCode: '12345',
    country: 'Debug Country',
    fullAddress: 'Debug Test Address, Debug City, 12345, Debug Country'
  };
  const newOrder = {
    id: `order-${Date.now()}`,
    customer: testCustomer,
    items: [
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: Array.isArray(product.images) ? product.images[0] : '',
        size: Array.isArray(product.sizes) ? product.sizes[0] : '',
        quantity: 1
      }
    ],
    subtotal: product.price,
    shipping: 0,
    total: product.price,
    paymentMethod: 'card',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  orders.push(newOrder);
  writeJsonFile(ordersFilePath, orders);
  return {
    success: true,
    testOrderCreated: {
      id: newOrder.id,
      customer: newOrder.customer.name,
      total: newOrder.total,
      items: newOrder.items.length
    }
  };
};

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const action = url.searchParams.get('action') || 'stats';
  try {
    let result;
    switch (action) {
      case 'stats':
        result = await getDbStats();
        break;
      case 'details':
        result = await getDetailedDbContents();
        break;
      case 'test-order':
        result = await testOrderCreation();
        break;
      default:
        result = { success: false, error: `Unknown action: ${action}` };
    }
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: `API error: ${e.message}` },
      { status: 500 }
    );
  }
} 