import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Path to our JSON file that serves as our database
const ordersFilePath = path.join(process.cwd(), 'data', 'orders.json');

// Helper to ensure the data directory exists
const ensureDataDirectoryExists = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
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
const writeOrdersToFile = (orders: any[]) => {
  ensureDataDirectoryExists();
  fs.writeFileSync(ordersFilePath, JSON.stringify(orders, null, 2), 'utf-8');
};

// GET specific order by ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const orders = readOrdersFromFile();
    const order = orders.find(order => order.id === id);
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(order);
  } catch (error) {
    console.error(`Error getting order ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// PATCH to update order status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const data = await request.json();
    
    // Validate status value
    if (!data.status || !['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(data.status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }
    
    const orders = readOrdersFromFile();
    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }
    
    // Update the order status
    orders[orderIndex].status = data.status;
    
    // Save the updated orders
    writeOrdersToFile(orders);
    
    return NextResponse.json(orders[orderIndex]);
  } catch (error) {
    console.error(`Error updating order ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
} 