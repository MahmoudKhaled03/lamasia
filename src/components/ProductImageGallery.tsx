'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import ImageGallery from 'react-image-gallery';
import Zoom from 'react-medium-image-zoom';
import 'react-image-gallery/styles/css/image-gallery.css';
import 'react-medium-image-zoom/dist/styles.css';

type ProductImageGalleryProps = {
  images: string[];
  productName: string;
};

// Helper to resolve image URLs
const getImageUrl = (src?: string) => {
  // If src is undefined or null, return a default fallback image
  if (!src) {
    return '/images/placeholder.jpg'; // Fallback image path
  }
  
  // If the image is an absolute URL or starts with a slash (from our uploads), return as is
  if (src.startsWith('http') || src.startsWith('/')) {
    return src;
  }
  // Otherwise, assume it's a relative path and prepend with /
  return `/${src}`;
};

const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({ images, productName }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Format images for the gallery
  const galleryImages = images.map(image => ({
    original: getImageUrl(image),
    thumbnail: getImageUrl(image),
    originalAlt: productName,
    thumbnailAlt: productName,
  }));

  // If there are no images, show a placeholder
  if (images.length === 0) {
    return (
      <div className="relative aspect-square bg-gray-100 rounded-lg">
        <Image
          src="/images/placeholder.jpg"
          alt={productName}
          fill
          className="object-contain"
        />
      </div>
    );
  }

  // For mobile devices, show a simpler gallery
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return (
      <div className="space-y-4">
        <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
          <Image
            src={getImageUrl(images[selectedImageIndex])}
            alt={productName}
            fill
            className="object-contain"
          />
        </div>
        
        {images.length > 1 && (
          <div className="flex flex-wrap gap-2 justify-center">
            {images.map((image, index) => (
              <div 
                key={index}
                className={`relative w-16 h-16 cursor-pointer border-2 rounded-md overflow-hidden ${
                  index === selectedImageIndex ? 'border-navy' : 'border-transparent'
                }`}
                onClick={() => setSelectedImageIndex(index)}
              >
                <Image
                  src={getImageUrl(image)}
                  alt={`${productName} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // For desktop, use the full gallery with zoom
  return (
    <div className="product-gallery">
      <style jsx global>{`
        .image-gallery-slide .image-gallery-image {
          max-height: 400px;
          object-fit: contain;
        }
        .image-gallery-thumbnails-container {
          display: flex;
          justify-content: center;
          margin-top: 10px;
        }
        .image-gallery-thumbnail {
          width: 60px;
          height: 60px;
          overflow: hidden;
          margin: 0 5px;
        }
        .image-gallery-thumbnail img {
          object-fit: cover;
          width: 100%;
          height: 100%;
        }
      `}</style>
      
      <ImageGallery
        items={galleryImages}
        showPlayButton={false}
        showFullscreenButton={true}
        showNav={images.length > 1}
        renderItem={(item) => (
          <Zoom>
            <div style={{ height: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <img 
                src={item.original} 
                alt={item.originalAlt || ''} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} 
              />
            </div>
          </Zoom>
        )}
      />
    </div>
  );
};

export default ProductImageGallery; 