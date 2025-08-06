import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const shippingFilePath = path.join(process.cwd(), 'data', 'shipping.json');

// Helper to ensure the data directory exists
const ensureDataDirectoryExists = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Helper to read shipping costs from file
function readShippingFromFile() {
  try {
    if (!fs.existsSync(shippingFilePath)) {
      return {};
    }
    const data = fs.readFileSync(shippingFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading shipping costs:', error);
    return {};
  }
}

// Helper to write shipping costs to file
function writeShippingToFile(data: any) {
  try {
    ensureDataDirectoryExists();
    fs.writeFileSync(shippingFilePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing shipping costs:', error);
    return false;
  }
}

// GET handler to retrieve shipping costs
export async function GET() {
  const shippingCosts = readShippingFromFile();
  return NextResponse.json({ success: true, data: shippingCosts });
}

// POST handler to update shipping costs
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    
    // Validate the data
    if (typeof data !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid data format' },
        { status: 400 }
      );
    }

    // Validate each shipping cost is a number or null (for free shipping)
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && (typeof value !== 'number' || value < 0)) {
        return NextResponse.json(
          { success: false, error: `Invalid shipping cost for ${key}` },
          { status: 400 }
        );
      }
    }

    // Write to file
    const success = writeShippingToFile(data);
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Failed to save shipping costs' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error updating shipping costs:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 