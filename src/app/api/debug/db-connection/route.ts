import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

/**
 * File database connection health check endpoint
 * Tests if the JSON data files can be read successfully
 */
export async function GET(req: NextRequest) {
  console.log('[DB-CONNECTION] Health check requested');
  try {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      throw new Error('Data directory does not exist');
    }
    const productsFile = path.join(dataDir, 'products.json');
    const ordersFile = path.join(dataDir, 'orders.json');

    const products = fs.existsSync(productsFile)
      ? JSON.parse(fs.readFileSync(productsFile, 'utf-8'))
      : [];
    const orders = fs.existsSync(ordersFile)
      ? JSON.parse(fs.readFileSync(ordersFile, 'utf-8'))
      : [];

    console.log('[DB-CONNECTION] Health check successful');
    return NextResponse.json({
      status: 'success',
      message: 'File database is accessible',
      timestamp: new Date().toISOString(),
      dbStats: {
        products: products.length,
        orders: orders.length
      }
    });
  } catch (error: any) {
    console.error('[DB-CONNECTION] Health check failed:', error);
    return NextResponse.json(
      {
        status: 'error',
        message: `File database error: ${error.message}`,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
} 