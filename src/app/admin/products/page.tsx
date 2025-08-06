import { Metadata } from 'next';
import AdminProductsClient from './AdminProductsClient';

export const metadata: Metadata = {
  title: 'Manage Products | La Masia Store',
  description: 'Admin panel for managing products',
};

export default function AdminProductsPage() {
  return <AdminProductsClient />;
} 