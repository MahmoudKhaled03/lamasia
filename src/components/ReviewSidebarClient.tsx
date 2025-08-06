'use client';
import React, { useState } from 'react';
import { usePathname } from 'next/navigation';

type ReviewSidebarClientProps = {
  images: string[];
};

const ReviewSidebarClient: React.FC<ReviewSidebarClientProps> = ({ images }) => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  // Hide sidebar on admin and checkout pages after initializing hooks
  if (pathname.startsWith('/admin') || pathname.startsWith('/checkout')) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-[55%] left-0 transform -translate-y-1/2 bg-navy text-yellow font-semibold py-2 px-4 rounded-r-md z-50 focus:outline-none focus:ring focus:ring-yellow"
      >
        ★ Reviews
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
          <div className="relative bg-white rounded-lg p-6 w-11/12 max-w-4xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 focus:outline-none"
            >
              ✕
            </button>
            <h2 className="text-2xl font-semibold mb-6 text-center">Customer Reviews</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-4">
              {images.map((src, idx) => (
                <div key={idx} className="w-full bg-white rounded-lg shadow-md p-4">
                  <img
                    src={src}
                    alt={`Review ${idx + 1}`}
                    className="w-full h-auto max-h-[400px] object-contain rounded-md mb-2"
                  />
                  <div className="flex justify-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.539 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ReviewSidebarClient; 