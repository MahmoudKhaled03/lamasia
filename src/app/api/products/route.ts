import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { eventService, EVENT_NAMES } from '@/lib/eventService';

// Path to our JSON file that will act as our database
const dataFilePath = path.join(process.cwd(), 'data', 'products.json');

// Helper to ensure the data directory exists
const ensureDataDirectoryExists = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Helper to read products from JSON file
const readProductsFromFile = (): any[] => {
  ensureDataDirectoryExists();
  
  if (!fs.existsSync(dataFilePath)) {
    // If file doesn't exist yet, return empty array
    return [];
  }
  
  const fileContent = fs.readFileSync(dataFilePath, 'utf-8');
  return JSON.parse(fileContent);
};

// Helper to write products to JSON file
const writeProductsToFile = (products: any[]) => {
  ensureDataDirectoryExists();
  fs.writeFileSync(dataFilePath, JSON.stringify(products, null, 2), 'utf-8');
};

// GET handler to retrieve all products
export async function GET() {
  try {
    const products = readProductsFromFile();
    // Sort products by order before returning
    const sortedProducts = products.slice().sort((a, b) => {
      const aOrder = typeof a.order === 'number' ? a.order : 0;
      const bOrder = typeof b.order === 'number' ? b.order : 0;
      return aOrder - bOrder;
    });
    return NextResponse.json(sortedProducts);
  } catch (error) {
    console.error('Error getting products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST handler to create a new product
export async function POST(request: Request) {
  try {
    const newProduct = await request.json();
    const products = readProductsFromFile();
    // Assign default order to new product (end of list)
    const maxOrder = products.reduce((max, p) => Math.max(max, typeof p.order === 'number' ? p.order : 0), -1);
    newProduct.order = maxOrder + 1;
    // Add the new product
    products.push(newProduct);
    writeProductsToFile(products);
    
    // Publish event to notify subscribers that products have been updated
    eventService.publish(EVENT_NAMES.PRODUCTS_UPDATED);
    
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
} 