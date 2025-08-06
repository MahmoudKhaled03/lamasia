import fs from 'fs';
import path from 'path';
import ReviewSidebarClient from '@/components/ReviewSidebarClient';

const ReviewSidebar = () => {
  const root = process.cwd();
  const reviewsDir = path.join(root, 'public', 'Review');
  let images: string[] = [];
  if (fs.existsSync(reviewsDir) && fs.statSync(reviewsDir).isDirectory()) {
    const files = fs
      .readdirSync(reviewsDir)
      .filter(file => /\.(png|jpe?g|gif|webp|svg)$/.test(file))
      .sort()
      .reverse();
    images = files.map(file => `/Review/${file}`);
  }
  return <ReviewSidebarClient images={images} />;
};

export default ReviewSidebar; 