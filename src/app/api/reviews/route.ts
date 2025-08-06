import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const reviewsDir = path.join(process.cwd(), 'public', 'Review');

const ensureDir = () => {
  if (!fs.existsSync(reviewsDir)) fs.mkdirSync(reviewsDir, { recursive: true });
};

// GET: List all review images
export async function GET() {
  try {
    ensureDir();
    const files = fs.existsSync(reviewsDir)
      ? fs.readdirSync(reviewsDir)
          .filter(f => /\.(png|jpe?g|gif|webp|svg)$/.test(f))
          .sort()
          .reverse()
      : [];
    const images = files.map(file => `/Review/${file}`);
    return NextResponse.json({ images });
  } catch (error) {
    console.error('Error listing review images:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

// POST: Upload new review images
export async function POST(request: NextRequest) {
  try {
    ensureDir();
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    if (!files.length) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }
    const uploaded: string[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = path.join(reviewsDir, fileName);
      await fs.promises.writeFile(filePath, buffer);
      uploaded.push(`/Review/${fileName}`);
    }
    return NextResponse.json({ success: true, images: uploaded });
  } catch (error) {
    console.error('Error uploading review images:', error);
    return NextResponse.json({ error: 'Failed to upload reviews' }, { status: 500 });
  }
}

// DELETE: Remove a review image
export async function DELETE(request: NextRequest) {
  try {
    const { filename } = await request.json();
    const base = path.basename(filename);
    const filePath = path.join(reviewsDir, base);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting review image:', error);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
} 