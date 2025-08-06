import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Path to our JSON file that acts as our database
const dataFilePath = path.join(process.cwd(), 'data', 'products.json');

// Helper to ensure the data directory exists
function ensureDataDirectoryExists() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// Helper to read products from JSON file
function readProductsFromFile(): any[] {
  ensureDataDirectoryExists();
  if (!fs.existsSync(dataFilePath)) {
    return [];
  }
  const fileContent = fs.readFileSync(dataFilePath, 'utf-8');
  return JSON.parse(fileContent);
}

// GET handler to retrieve debug info about products
export async function GET() {
  try {
    const products = readProductsFromFile();
    // Group by ID length to detect any anomalies
    const idLengths = new Map<number, number>();
    products.forEach(product => {
      const idLength = product.id?.length || 0;
      idLengths.set(idLength, (idLengths.get(idLength) || 0) + 1);
    });
    const idLengthDistribution = Array.from(idLengths.entries())
      .map(([length, count]) => ({ length, count }))
      .sort((a, b) => a.length - b.length);

    return NextResponse.json({
      success: true,
      productCount: products.length,
      idLengthDistribution,
      products
    });
  } catch (error) {
    console.error('Error in debug products:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve product debug info' },
      { status: 500 }
    );
  }
} 