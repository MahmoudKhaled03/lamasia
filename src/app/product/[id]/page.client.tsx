"use client";

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DirectOrderForm from '@/components/DirectOrderForm';
import ProductImageGallery from '@/components/ProductImageGallery';
import { useEffect, useState } from 'react';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { productService } from '@/lib/productService';
import { useCartStore } from '@/lib/useCartStore';
import dynamic from 'next/dynamic';
import { useProducts } from '@/context/ProductContext';
import ProductCard from '@/components/ProductCard';
import Image from 'next/image';
import GuaranteeSection from '@/components/GuaranteeSection';

// Dynamically import the CartAddedModal to avoid hydration issues
const CartAddedModal = dynamic(() => import('@/components/CartAddedModal'), {
  ssr: false,
});

type ProductPageClientProps = {
  id: string;
};

// Component to wrap client-only content
const ClientOnly = ({ children }: { children: React.ReactNode }) => {
  const [hasMounted, setHasMounted] = useState(false);
  
  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  if (!hasMounted) {
    return null;
  }
  
  return <>{children}</>;
};

// Custom hook to check if component has mounted
const useHasMounted = () => {
  const [hasMounted, setHasMounted] = useState(false);
  
  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  return hasMounted;
};

export default function ProductPageClient({ id }: ProductPageClientProps) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(0);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const hasMounted = useHasMounted();
  
  // Cart store operations
  const addToCart = useCartStore(state => state.addItem);
  const clearCart = useCartStore(state => state.clearCart);
  const { products: allProducts } = useProducts();
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  
  // Initialize sizesStock if missing
  const ensureProductHasSizesStock = (product: Product): Product => {
    if (!product.sizesStock) {
      // Initialize with 0 stock for each size
      const sizesStock = product.sizes.reduce((acc, size) => {
        acc[size] = 0;
        return acc;
      }, {} as Record<string, number>);
      
      return {
        ...product,
        sizesStock
      };
    }
    return product;
  };
  
  // Get available sizes (sizes with stock > 0)
  const getAvailableSizes = (product: Product): string[] => {
    const updatedProduct = ensureProductHasSizesStock(product);
    return updatedProduct.sizes.filter(size => 
      (updatedProduct.sizesStock?.[size] || 0) > 0
    );
  };
  
  // Check if a size is in stock
  const isSizeInStock = (size: string): boolean => {
    if (!product || !product.sizesStock) return false;
    return (product.sizesStock[size] || 0) > 0;
  };
  
  // Get stock quantity for a specific size safely
  const getSizeStock = (size: string): number => {
    if (!product || !product.sizesStock) return 0;
    return product.sizesStock[size] || 0;
  };
  
  // Validation function for size and quantity
  const validateSelection = (): boolean => {
    setValidationError(null);
    
    if (!selectedSize) {
      setValidationError("Please select a size");
      return false;
    }
    
    if (!isSizeInStock(selectedSize)) {
      setValidationError("Selected size is out of stock");
      return false;
    }
    
    if (quantity <= 0) {
      setValidationError("Please select a valid quantity");
      return false;
    }
    
    const stockForSize = getSizeStock(selectedSize);
    if (quantity > stockForSize) {
      setValidationError(`Only ${stockForSize} items available in this size`);
      return false;
    }
    
    return true;
  };
  
  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Get product by ID from API
        const fetchedProduct = await productService.getProductById(id);
        
        if (fetchedProduct) {
          // Ensure product has sizesStock initialized
          const updatedProduct = ensureProductHasSizesStock(fetchedProduct);
          setProduct(updatedProduct);
          
        } else {
          // Product not found, redirect back to products page
          console.error('Product not found with ID:', id);
          router.push('/products');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchProduct();
  }, [id, router]);

  useEffect(() => {
    if (product) {
      const filtered = allProducts.filter(p => p.category.toLowerCase() === product.category.toLowerCase() && p.id !== product.id);
      setRelatedProducts(filtered);
    }
  }, [product, allProducts]);

  const handleAddToCart = async () => {
    if (!validateSelection()) return;
    
    setIsLoading(true);
    
    try {
      // Check stock availability with backend
      const response = await fetch('/api/products/check-stock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: product?.id,
          size: selectedSize,
          quantity: quantity
        }),
      });
      
      const result = await response.json();
      
      if (!result.success) {
        setError(result.error || 'Could not add to cart. Please try again.');
        return;
      }
      
      // If available, add to cart
      if (product) {
        addToCart(product, selectedSize, quantity);
        
        // Show the modal instead of the simple notification
        setShowCartModal(true);
      }
    } catch (err) {
      console.error('Error checking stock:', err);
      setError('Failed to add to cart. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuyNow = async () => {
    // Validate size and quantity first
    if (!validateSelection()) return;
    // Clear any existing cart items for direct purchase
    clearCart();
    setIsLoading(true);
    
    try {
      // Check stock availability with backend
      const response = await fetch('/api/products/check-stock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: product?.id,
          size: selectedSize,
          quantity: quantity
        }),
      });
      
      const result = await response.json();
      
      if (!result.success) {
        setError(result.error || 'Could not process order. Please try again.');
        return;
      }
      
      // If available, add to cart and redirect to checkout
      if (product) {
        // Add each selected unit separately
        addToCart(product, selectedSize, quantity);
        
        // Only redirect after component has mounted
        if (hasMounted) {
          router.push('/checkout');
        }
      }
    } catch (err) {
      console.error('Error checking stock:', err);
      setError('Failed to process order. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="container-custom py-8">
          <div className="flex justify-center items-center h-[50vh]">
            <p className="text-lg">Loading product...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }
  
  if (error) {
    return (
      <>
        <Header />
        <main className="container-custom py-8">
          <div className="flex justify-center items-center h-[50vh]">
            <p className="text-lg text-red-600">{error}</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }
  
  if (!product) {
    return null; // Router will handle redirecting
  }
  
  // Get available sizes for this product
  const availableSizes = getAvailableSizes(product);
  const isOutOfStock = availableSizes.length === 0;

  return (
    <>
      <Header />
      <main className="container-custom py-8">
        <div className="mb-6">
          <Link href="/products" className="text-navy hover:underline inline-block">
            <span>Back to products</span>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
          <ClientOnly>
            <div className="relative aspect-square">
              <ProductImageGallery 
                images={product.images} 
                productName={product.name}
              />
            </div>
          </ClientOnly>
          
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-navy mb-2">{product.name}</h1>
            {product.originalPrice && product.originalPrice > product.price ? (
              <div className="mb-4">
                <p className="text-xl text-gray-500 line-through">{formatCurrency(product.originalPrice)}</p>
                <p className="text-2xl text-maroon font-bold">{formatCurrency(product.price)}</p>
              </div>
            ) : (
              <p className="text-2xl text-maroon font-bold mb-4">{formatCurrency(product.price)}</p>
            )}
            
            {/* Out of Stock Badge */}
            {isOutOfStock && (
              <div className="bg-red-100 text-red-700 px-3 py-1 rounded-md inline-block mb-4 font-medium">
                Out of Stock
              </div>
            )}
            
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-2">Description</h2>
              <p className="text-gray-700 whitespace-pre-line">{product.description}</p>
            </div>
            
            {product.sizeChart && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-2">Size Chart</h2>
                <img
                  src={product.sizeChart}
                  alt="Size Chart"
                  className="w-full max-h-[400px] object-contain rounded mb-4"
                />
              </div>
            )}
            
            {/* Product Options */}
            <ClientOnly>
              <div className="mb-6">
                <div className="mb-4">
                  <label htmlFor="size" className="block font-medium mb-1">
                    Select Size
                  </label>
                  {isOutOfStock ? (
                    <p className="text-gray-500">No sizes available</p>
                  ) : (
                    <select
                      id="size"
                      value={selectedSize}
                      onChange={(e) => {
                        setSelectedSize(e.target.value);
                        setValidationError(null);
                      }}
                      className="w-full p-2 border rounded-md border-gray-300"
                      required
                    >
                      <option value="">Select a size</option>
                      {product.sizes.map((size) => (
                        <option 
                          key={size} 
                          value={size} 
                          disabled={!isSizeInStock(size)}
                        >
                          {size} {!isSizeInStock(size) ? "(Out of Stock)" : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="quantity" className="block font-medium mb-1">
                    Quantity
                  </label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setQuantity(prev => Math.max(0, prev - 1));
                        setValidationError(null);
                      }}
                      className="px-3 py-1 border border-gray-300 rounded-l-md bg-gray-100 hover:bg-gray-200"
                      disabled={isOutOfStock}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      id="quantity"
                      min="0"
                      max={getSizeStock(selectedSize)}
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        const max = getSizeStock(selectedSize) || 0;
                        setQuantity(Math.min(max, Math.max(0, val)));
                        setValidationError(null);
                      }}
                      className="w-16 p-2 text-center border-t border-b border-gray-300"
                      disabled={isOutOfStock}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const max = getSizeStock(selectedSize) || 0;
                        setQuantity(prev => Math.min(max, prev + 1));
                        setValidationError(null);
                      }}
                      className="px-3 py-1 border border-gray-300 rounded-r-md bg-gray-100 hover:bg-gray-200"
                      disabled={isOutOfStock || quantity >= getSizeStock(selectedSize)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Validation Error */}
              {validationError && (
                <div className="bg-red-100 text-red-700 px-4 py-2 rounded-md mb-4">
                  {validationError}
                </div>
              )}
              
              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleBuyNow}
                  className={`bg-maroon text-white py-3 px-6 rounded-md hover:bg-maroon/90 transition flex items-center justify-center ${
                    isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  disabled={isOutOfStock}
                  type="button"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  Buy Now
                </button>
                
                <button
                  onClick={handleAddToCart}
                  className={`border border-navy text-navy py-3 px-6 rounded-md hover:bg-navy/10 transition flex items-center justify-center ${
                    isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  disabled={isOutOfStock}
                  type="button"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Cart
                </button>
              </div>
              
              {/* Direct Order Form (if needed for backward compatibility) */}
              {Boolean(showOrderForm) && !isOutOfStock && (
                <DirectOrderForm product={product} />
              )}
              
              {/* Cart Added Modal */}
              <CartAddedModal
                isOpen={showCartModal}
                onClose={() => setShowCartModal(false)}
                product={product}
                selectedSize={selectedSize}
                quantity={quantity}
              />
            </ClientOnly>
          </div>
        </div>
      {/* Guarantee section */}
      <div className="container-custom py-12">
        <GuaranteeSection />
      </div>
      {/* FAQ section */}
      <div className="container-custom py-8">
        <details className="mb-4 border border-gray-200 rounded-md p-4">
          <summary className="font-semibold cursor-pointer">When will my order arrive?</summary>
          <p className="mt-2 text-gray-700">Your order will be processed and shipped, and should arrive within 2-6 business days.</p>
        </details>
      </div>
        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-4">More in {product.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
} 