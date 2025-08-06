import { Metadata } from 'next';
import AdminOrdersClient from './AdminOrdersClient';

export const metadata: Metadata = {
  title: 'Manage Orders | La Masia Store',
  description: 'Admin panel for managing orders',
};

export default function AdminOrdersPage() {
  return <AdminOrdersClient />;
} 