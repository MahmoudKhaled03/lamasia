import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';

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

// Helper to check if a product has any available stock
const hasAvailableStock = (product: Product): boolean => {
  if (!product.sizesStock) return true; // Default to true if sizesStock is not defined yet
  return Object.values(product.sizesStock).some(stock => stock > 0);
};

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = !hasAvailableStock(product);
  
  return (
    <div className="group bg-white border-2 border-gray-100 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:border-navy/20">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative h-64 mx-auto bg-white flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white"></div>
          <Image 
            src={getImageUrl(product.images?.[0])}
            alt={product.name}
            className={`object-contain z-10 transition-transform duration-300 group-hover:scale-105 ${isOutOfStock ? 'opacity-70' : ''}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {isOutOfStock && (
            <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 text-sm font-bold uppercase rounded-full z-20">
              Out of Stock
            </div>
          )}
        </div>
        
        <div className="p-6 border-t border-gray-100">
          <div className="text-center">
            <h3 className="text-navy text-lg font-semibold mb-2 group-hover:text-maroon transition-colors">
              {product.name}
            </h3>
            {product.originalPrice && product.originalPrice > product.price ? (
              <div className="flex items-center justify-center mb-1">
                <p className="text-gray-500 line-through mr-2">
                  {formatCurrency(product.originalPrice)}
                </p>
                <p className="text-maroon font-bold text-xl">
                  {formatCurrency(product.price)}
                </p>
              </div>
            ) : (
              <p className="text-maroon font-bold text-xl mb-1">
                {formatCurrency(product.price)}
              </p>
            )}
            <div className="inline-block px-3 py-1 bg-navy/5 rounded-full">
              <p className="text-xs text-navy/70 uppercase tracking-wider font-medium">
                {product.category}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
} 