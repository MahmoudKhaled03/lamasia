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
    if (!data.productId || !data.size) {
      return NextResponse.json(
        { success: false, error: 'Product ID and size must be provided' },
        { status: 400 }
      );
    }
    
    const { productId, size } = data;
    
    console.log(`Verifying product ID: ${productId} with size: ${size}`);
    
    // Find the product from our file database
    const products = readProductsFromFile();
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      console.log(`Product not found: ${productId}`);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Product not found',
        },
        { status: 200 }  // Using 200 status since this is expected behavior
      );
    }
    
    // Get the available sizes from the product
    const availableSizes = product.sizes || [];
    
    // Check if the requested size exists
    const sizeExists = availableSizes.includes(size);
    
    if (!sizeExists) {
      console.log(`Size ${size} not available for product ${productId}`);
      console.log(`Available sizes:`, availableSizes);
      return NextResponse.json(
        { 
          success: false, 
          error: 'المنتج غير متوفر حالياً بهذا المقاس. يرجى اختيار مقاس آخر.',
          availableSizes: availableSizes
        },
        { status: 200 }
      );
    }
    
    // Check if size is in stock
    const stock = product.sizesStock?.[size] || 0;
    if (stock <= 0) {
      console.log(`Size ${size} is out of stock for product ${productId}`);
      return NextResponse.json(
        { 
          success: false, 
          error: 'المنتج غير متوفر حالياً بهذا المقاس. يرجى اختيار مقاس آخر.',
          availableSizes: availableSizes.filter((s: string) => (product.sizesStock?.[s] || 0) > 0)
        },
        { status: 200 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Product is available in the requested size',
      productId,
      size,
      stock
    });
  } catch (error) {
    console.error('Error verifying product size:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify product size' },
      { status: 500 }
    );
  }
} 