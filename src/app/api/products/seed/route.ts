import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { products as initialProducts } from '@/lib/data';

// Path to our JSON file that will act as our database
const dataFilePath = path.join(process.cwd(), 'data', 'products.json');

// Helper to ensure the data directory exists
const ensureDataDirectoryExists = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Helper to write products to JSON file
const writeProductsToFile = (products: any[]) => {
  ensureDataDirectoryExists();
  fs.writeFileSync(dataFilePath, JSON.stringify(products, null, 2), 'utf-8');
};

// POST handler to seed the database with initial products
export async function POST() {
  try {
    // Check if the data file already exists
    if (fs.existsSync(dataFilePath)) {
      return NextResponse.json(
        { message: 'Products have already been seeded' },
        { status: 200 }
      );
    }
    
    // Seed the database with initial products
    writeProductsToFile(initialProducts);
    
    return NextResponse.json(
      { message: 'Products seeded successfully', count: initialProducts.length },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error seeding products:', error);
    return NextResponse.json(
      { error: 'Failed to seed products' },
      { status: 500 }
    );
  }
} 