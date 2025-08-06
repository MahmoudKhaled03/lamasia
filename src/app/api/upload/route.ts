import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { mkdir } from 'fs/promises';

// New route segment configuration
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Handles image uploads for products
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files uploaded' },
        { status: 400 }
      );
    }

    const uploadedImages: string[] = [];
    
    // Ensure the upload directory exists
    const uploadPath = path.join(process.cwd(), 'public', 'images', 'products');
    try {
      await mkdir(uploadPath, { recursive: true });
    } catch (err) {
      console.log('Directory already exists or creation failed');
    }
    
    // Process each file
    for (const file of files) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        return NextResponse.json(
          { error: 'Only image files are allowed' },
          { status: 400 }
        );
      }
      
      // Validate file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'Image size should be less than 5MB' },
          { status: 400 }
        );
      }
      
      // Create a unique filename
      const fileExt = path.extname(file.name).toLowerCase() || '.jpg';
      const fileName = `${crypto.randomUUID()}${fileExt}`;
      
      // Set save path (relative to project root)
      const relativePath = `/images/products/${fileName}`;
      const uploadDir = path.join(process.cwd(), 'public', relativePath);
      
      // Convert file to Buffer
      const buffer = Buffer.from(await file.arrayBuffer());
      
      // Save file
      await writeFile(uploadDir, buffer);
      
      // Add to result
      uploadedImages.push(relativePath);
    }

    // Return success response with uploaded images
    return NextResponse.json({ 
      success: true, 
      images: uploadedImages 
    });
    
  } catch (error) {
    console.error('Error uploading files:', error);
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    );
  }
} 