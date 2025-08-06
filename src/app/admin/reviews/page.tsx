import { Metadata } from 'next';
import AdminLayout from '@/components/AdminLayout';
import AdminReviewsClient from '@/components/AdminReviewsClient';

export const metadata: Metadata = {
  title: 'Manage Reviews | La Masia Store',
  description: 'Admin panel for managing reviews'
};

export default function AdminReviewsPage() {
  return (
    <AdminLayout>
      <div className="p-6 bg-white rounded-lg shadow-sm">
        <AdminReviewsClient />
      </div>
    </AdminLayout>
  );
} 