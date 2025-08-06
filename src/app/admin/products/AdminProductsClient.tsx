"use client";

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import AdminProducts from '@/components/AdminProducts';

export default function AdminProductsClient() {
  const [productsCount, setProductsCount] = useState(0);
  
  useEffect(() => {
    // Load product count
    try {
      const savedProducts = localStorage.getItem('admin_products');
      if (savedProducts) {
        const products = JSON.parse(savedProducts);
        setProductsCount(products.length);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }, []);
  
  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Product Management</h1>
        <p className="text-gray-600">Manage your store's product inventory ({productsCount} products)</p>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm p-6">
        <AdminProducts />
      </div>
    </AdminLayout>
  );
} 