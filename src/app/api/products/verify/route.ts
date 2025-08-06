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
    
    // Check if productIds is provided and is an array
    if (!data.productIds || !Array.isArray(data.productIds) || data.productIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Product IDs must be provided as an array' },
        { status: 400 }
      );
    }
    
    const productIds = data.productIds;
    
    // Find all products that match the provided IDs
    const products = readProductsFromFile();
    const foundProducts = products.filter(product => productIds.includes(product.id));
    
    // Extract just the IDs that were found
    const foundIds = foundProducts.map(product => product.id);
    
    // Check which IDs were not found
    const missingIds = productIds.filter((id: string) => !foundIds.includes(id));
    
    if (missingIds.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Some products could not be found',
          missingProductIds: missingIds,
          foundProductIds: foundIds
        },
        { status: 200 }  // Using 200 status since this is expected behavior
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'All products verified',
      foundProductIds: foundIds
    });
  } catch (error) {
    console.error('Error verifying products:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to verify products',
      },
      { status: 500 }
    );
  }
} 