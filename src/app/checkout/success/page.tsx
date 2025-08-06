"use client";

import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function CheckoutSuccessPage() {
  return (
    <>
      <Header />
      <main className="container-custom py-12">
        <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-md">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-100 p-3 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-center mb-4">شكراً لك!</h1>
          <p className="text-gray-600 text-center mb-6">
            تم استلام طلبك بنجاح وسيتم التواصل معك قريباً لتأكيد الطلب.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/" className="btn-primary text-center">
              مواصلة التسوق
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
} 