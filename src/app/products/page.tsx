import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FilteredProductGrid from '@/components/FilteredProductGrid';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Products | La Masia Store',
  description: 'Browse our collection of high quality products',
};

export default function ProductsPage() {
  return (
    <>
      <Header />
      <main className="container-custom py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-navy">Products</h1>
          <div className="hidden md:block">
            <Link 
              href="/cart" 
              className="btn-primary"
            >
              View Cart
            </Link>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <aside className="md:col-span-1">
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Categories</h3>
                <ul className="space-y-1">
                  <Link href="/products?category=jersey" className="block py-1 text-navy hover:underline">
                    Jerseys
                  </Link>
                </ul>
              </div>
            </div>
          </aside>
          
          <div className="md:col-span-3">
            <Suspense fallback={<p>Loading products...</p>}>
              <FilteredProductGrid />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
} 