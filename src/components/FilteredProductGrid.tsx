"use client";

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Product } from '@/types';
import ProductCard from './ProductCard';
import { useProducts } from '@/context/ProductContext';

const FilteredProductGrid = () => {
  const searchParams = useSearchParams();
  const category = searchParams.get('category');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const { products, isLoading, error } = useProducts();
  
  // Filter products when products data changes or category changes
  useEffect(() => {
    if (category && products.length > 0) {
      setFilteredProducts(products.filter(product => product.category.toLowerCase() === category.toLowerCase()));
    } else {
      setFilteredProducts(products);
    }
  }, [category, products]);

  if (isLoading) {
    return (
      <div className="col-span-full text-center py-12">
        <p className="text-lg text-gray-600">Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="col-span-full text-center py-12">
        <p className="text-lg text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredProducts.length > 0 ? (
        filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))
      ) : (
        <div className="col-span-full text-center py-12">
          <p className="text-lg text-gray-600">No products found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default FilteredProductGrid;