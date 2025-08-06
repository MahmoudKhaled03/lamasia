import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Path to our JSON file that serves as our database
const dataFilePath = path.join(process.cwd(), 'data', 'products.json');

// Helper to read products from JSON file
const readProductsFromFile = (): any[] => {
  if (!fs.existsSync(dataFilePath)) {
    return [];
  }
  
  const fileContent = fs.readFileSync(dataFilePath, 'utf-8');
  return JSON.parse(fileContent);
};

export async function POST(req: NextRequest) {
  try {
    // Parse the request
    const data = await req.json();
    
    // Check if product info is provided
    if (!data.productId || !data.size || !data.quantity) {
      return NextResponse.json(
        { success: false, error: 'Product ID, size, and quantity must be provided' },
        { status: 400 }
      );
    }
    
    const { productId, size, quantity } = data;
    
    // Find the product from our file database
    const products = readProductsFromFile();
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Product not found',
        },
        { status: 404 }
      );
    }
    
    // Get the available sizes from the product
    const availableSizes = product.sizes || [];
    
    // Check if the requested size exists
    const sizeExists = availableSizes.includes(size);
    
    if (!sizeExists) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'The selected size is not available for this product.',
        },
        { status: 200 }
      );
    }
    
    // Check if size is in stock and has enough quantity
    const stock = product.sizesStock?.[size] || 0;
    
    if (stock <= 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'This size is currently out of stock.',
          isOutOfStock: true
        },
        { status: 200 }
      );
    }
    
    if (stock < quantity) {
      return NextResponse.json(
        {
          success: false,
          error: 'The requested quantity is not available for this size.',
          maxAvailable: stock  // Only reveal this if needed for UX purposes
        },
        { status: 200 }
      );
    }
    
    return NextResponse.json({
      success: true,
      available: true,
      message: 'Product is available in the requested size and quantity'
    });
  } catch (error) {
    console.error('Error checking stock:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to check product stock' },
      { status: 500 }
    );
  }
} 