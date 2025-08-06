import { Metadata } from 'next';
import AdminLoginForm from '@/components/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Admin Login | La Masia Store',
  description: 'Login to the admin dashboard',
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-navy py-4 px-6">
          <h1 className="text-xl text-white font-bold">La Masia Store Admin</h1>
        </div>
        <div className="p-6">
          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
} 