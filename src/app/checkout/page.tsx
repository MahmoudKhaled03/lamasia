"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCartStore } from '@/lib/useCartStore';
import { formatCurrency } from '@/lib/utils';
import { EGYPT_GOVERNORATES } from "@/lib/data";
import { shippingService } from "@/lib/shippingService";
import StatusMessage from '@/components/StatusMessage';

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { items, clearCart, getSubtotal, removeItem } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [shipping, setShipping] = useState(0);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    phone2: '',
    governorate: '',
    address: '',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Wait for client-side hydration to complete
  useEffect(() => {
    setMounted(true);
  }, []);
  
  const subtotal = getSubtotal();
  const total = subtotal + shipping;

  const handleGovernorateChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const governorate = e.target.value;
    setFormData({ ...formData, governorate });
    const cost = await shippingService.getShippingCost(governorate);
    setShipping(cost);
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when field is updated
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear order error when any field is updated
    if (orderError) {
      setOrderError(null);
    }
  };
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Primary phone number is required';
    } else {
      const phoneDigits = formData.phone.replace(/[^\d]/g, '');
      if (phoneDigits.length !== 11) {
        newErrors.phone = 'Phone number must be 11 digits';
      }
    }
    
    if (formData.phone2.trim()) {
      const phone2Digits = formData.phone2.replace(/[^\d]/g, '');
      if (phone2Digits.length !== 11) {
        newErrors.phone2 = 'Secondary phone number must be 11 digits';
      }
    }
    
    if (!formData.governorate) {
      newErrors.governorate = 'Governorate selection is required';
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'Detailed address is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setOrderError(null);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: {
            name: formData.fullName,
            phone: formData.phone,
            phone2: formData.phone2 || undefined,
            address: formData.address,
            city: formData.governorate,
            country: 'Egypt'
          },
          items: items.map(item => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            image: item.image,
            size: item.size,
            quantity: item.quantity
          })),
          subtotal,
          shipping,
          total,
          paymentMethod: 'cash'
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        clearCart();
        setOrderSuccess(true);
      } else {
        let orderErrorMessage = result.error;
        switch (result.error) {
          case 'Phone number must be 11 digits':
            setErrors(prev => ({ ...prev, phone: orderErrorMessage }));
            break;
          case 'Secondary phone number must be 11 digits':
            setErrors(prev => ({ ...prev, phone2: orderErrorMessage }));
            break;
          case 'Please select a valid Egyptian governorate':
            setErrors(prev => ({ ...prev, governorate: 'Please select a valid Egyptian governorate' }));
            break;
          case 'Customer information is missing':
            orderErrorMessage = 'Customer information is missing';
            break;
          case 'Order must contain at least one item':
            orderErrorMessage = 'Order must contain at least one item';
            break;
          default:
            if (result.error.includes('Customer information is incomplete')) {
              orderErrorMessage = 'Customer information is incomplete';
            } else if (result.error.includes('Insufficient stock')) {
              orderErrorMessage = 'Requested quantity is not available in stock';
            }
        }
        setOrderError(orderErrorMessage);
      }
    } catch (error) {
      setOrderError('An error occurred while placing the order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (!mounted) {
    return null;
  }

  // Show empty cart message
  if (items.length === 0 && !orderSuccess) {
    return (
      <div className="min-h-screen flex flex-col">
        <div dir="ltr">
          <Header />
        </div>
        
        <main className="flex-grow container mx-auto px-4 py-8 flex justify-center items-center" dir="ltr">
          <div className="w-full max-w-4xl text-center">
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-navy mb-4">Your cart is empty</h1>
              <p className="text-xl mb-6">You cannot proceed with an empty cart.</p>
              <Link 
                href="/products" 
                className="inline-block bg-navy text-white px-8 py-3 rounded-md hover:bg-navy/90 transition-colors"
              >
                Browse Products
              </Link>
            </div>
          </div>
        </main>
        
        <div dir="ltr">
          <Footer />
        </div>
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen flex flex-col">
        <div dir="ltr">
          <Header />
        </div>
        
        <main className="flex-grow container mx-auto px-4 py-8 flex justify-center items-center" dir="ltr">
          <div className="w-full max-w-4xl text-center">
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h1 className="text-3xl font-bold text-navy mb-4">Thank you!</h1>
              <p className="text-xl mb-6">Your order has been placed successfully.</p>
              <p className="text-gray-600 mb-8">We will contact you soon to confirm your order.</p>
              <Link 
                href="/" 
                className="inline-block bg-navy text-white px-8 py-3 rounded-md hover:bg-navy/90 transition-colors"
              >
                Return to Home
              </Link>
            </div>
          </div>
        </main>
        
        <div dir="ltr">
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div dir="ltr">
        <Header />
      </div>
      
      <main className="flex-grow container mx-auto px-4 py-8 flex justify-center items-center" dir="ltr">
        <div className="w-full max-w-4xl">
          <h1 className="text-2xl font-bold mb-8 text-center">Checkout</h1>
          
          {orderError && (
            <div className="mb-6">
              <StatusMessage type="error" message={orderError} />
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label htmlFor="fullName" className="block font-medium mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`w-full p-2 border rounded-md text-right ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                  required
                />
                {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block font-medium mb-1">
                  Primary Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full p-2 border rounded-md text-right ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                  required
                />
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="phone2" className="block font-medium mb-1">
                  Secondary Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  id="phone2"
                  name="phone2"
                  value={formData.phone2}
                  onChange={handleChange}
                  className={`w-full p-2 border rounded-md text-right ${errors.phone2 ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.phone2 && <p className="text-red-500 text-sm mt-1">{errors.phone2}</p>}
              </div>

              <div>
                <label htmlFor="governorate" className="block font-medium mb-1">
                  Governorate *
                </label>
                <select
                  id="governorate"
                  name="governorate"
                  value={formData.governorate}
                  onChange={handleGovernorateChange}
                  className={`w-full p-2 border rounded-md text-right ${errors.governorate ? 'border-red-500' : 'border-gray-300'}`}
                  required
                >
                  <option value="">Select Governorate</option>
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
                {errors.governorate && <p className="text-red-500 text-sm mt-1">{errors.governorate}</p>}
                {formData.governorate && (
                  <p className="text-navy text-sm mt-1">
                    Shipping Cost: {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="address" className="block font-medium mb-1">
                  Detailed Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className={`w-full p-2 border rounded-md text-right ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
                  required
                />
                {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full bg-navy text-white py-3 rounded-md ${
                  isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-navy/90'
                }`}
              >
                {isSubmitting ? 'Placing order...' : 'Place order'}
              </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              {items.map((item) => (
                <div key={item.id} className="flex items-center mb-4 pb-4 border-b">
                  <div className="ml-4 flex-1 text-right">
                    <h3 className="font-medium flex justify-between items-center">
                      <span>{item.name}</span>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-800 text-sm ml-2"
                      >Remove</button>
                    </h3>
                    <p className="text-sm text-gray-500">Size: {item.size}</p>
                    <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                  </div>
                  <div className="relative h-20 w-20 flex-shrink-0">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover rounded"
                      />
                    )}
                  </div>
                </div>
              ))}

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping:</span>
                  <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                  <span>Total:</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
      
      <div dir="ltr">
        <Footer />
      </div>
    </div>
  );
} 