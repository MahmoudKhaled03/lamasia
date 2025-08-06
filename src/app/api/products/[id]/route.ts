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

// GET handler to retrieve a specific product by ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const products = readProductsFromFile();
    const product = products.find((p) => p.id === id);
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(product);
  } catch (error) {
    console.error(`Error getting product ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// PUT handler to update a specific product
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const updatedProduct = await request.json();
    const products = readProductsFromFile();
    
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    // Update the product
    products[index] = { ...updatedProduct, id };
    writeProductsToFile(products);
    
    // Publish event to notify subscribers that products have been updated
    eventService.publish(EVENT_NAMES.PRODUCTS_UPDATED);
    
    return NextResponse.json(products[index]);
  } catch (error) {
    console.error(`Error updating product ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// DELETE handler to delete a specific product
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const products = readProductsFromFile();
    
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    // Remove the product
    const deletedProduct = products[index];
    products.splice(index, 1);
    writeProductsToFile(products);
    
    // Publish event to notify subscribers that products have been updated
    eventService.publish(EVENT_NAMES.PRODUCTS_UPDATED);
    
    return NextResponse.json(deletedProduct);
  } catch (error) {
    console.error(`Error deleting product ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
} 