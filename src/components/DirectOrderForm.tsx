"use client";

import { useState } from "react";
import { EGYPT_GOVERNORATES } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";
import { shippingService } from "@/lib/shippingService";
import { Product } from "@/types";
import StatusMessage from './StatusMessage';

interface DirectOrderFormProps {
  product: Product;
}

interface FormState {
  fullName: string;
  phone: string;
  phone2: string;
  governorate: string;
  address: string;
  size: string;
}

const DirectOrderForm = ({ product }: DirectOrderFormProps) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<FormState>({
    fullName: '',
    phone: '',
    phone2: '',
    governorate: '',
    address: '',
    size: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [shipping, setShipping] = useState(0);

  // Get available sizes (sizes with stock > 0)
  const getAvailableSizes = () => {
    if (!product.sizesStock) return product.sizes;
    
    return product.sizes.filter(size => 
      (product.sizesStock[size] || 0) > 0
    );
  };
  
  const availableSizes = getAvailableSizes();

  // Update shipping cost when governorate changes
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
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Required fields validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'الاسم الكامل مطلوب';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'رقم الهاتف الأساسي مطلوب';
    } else {
      // Phone format validation
      const phoneDigits = formData.phone.replace(/[^\d]/g, '');
      if (phoneDigits.length < 8 || phoneDigits.length > 15) {
        newErrors.phone = 'رقم الهاتف يجب أن يكون بين 8 و 15 رقم';
      }
    }
    
    // Optional phone2 validation if provided
    if (formData.phone2.trim()) {
      const phone2Digits = formData.phone2.replace(/[^\d]/g, '');
      if (phone2Digits.length < 8 || phone2Digits.length > 15) {
        newErrors.phone2 = 'رقم الهاتف الثانوي يجب أن يكون بين 8 و 15 رقم';
      }
    }
    
    if (!formData.governorate) {
      newErrors.governorate = 'اختيار المحافظة مطلوب';
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'العنوان التفصيلي مطلوب';
    }
    
    if (!formData.size) {
      newErrors.size = 'اختيار المقاس مطلوب';
    }
    
    // Check if the selected size is still in stock
    if (formData.size && product.sizesStock && (product.sizesStock[formData.size] || 0) <= 0) {
      newErrors.size = 'هذا المقاس لم يعد متوفرًا في المخزون. يرجى اختيار مقاس آخر.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setOrderError(null);
    
    try {
      // Log product ID for debugging
      console.log('Submitting order with product ID:', {
        id: product.id,
        idType: typeof product.id,
        idLength: product.id.length,
        product: product.name
      });
      
      // First check if the product exists
      const verifyResponse = await fetch('/api/products/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productIds: [product.id] }),
      });
      
      const verifyResult = await verifyResponse.json();
      console.log('Product verification result:', verifyResult);
      
      if (!verifyResult.success) {
        // If verification failed due to product ID mismatch, try to log more details
        if (verifyResult.missingProductIds && verifyResult.missingProductIds.includes(product.id)) {
          console.error('Product ID mismatch detected:', {
            requestedId: product.id,
            foundIds: verifyResult.foundProductIds || []
          });
          
          // Optional: Try to fetch debug info about all products
          try {
            const debugResponse = await fetch('/api/debug-products');
            const debugData = await debugResponse.json();
            console.log('Debug products data:', debugData);
          } catch (debugError) {
            console.error('Failed to fetch debug data:', debugError);
          }
        }
        
        throw new Error('المنتج غير متوفر حالياً. يرجى اختيار منتج آخر.');
      }
      
      // Then check if the product is available in the requested size
      const verifySizeResponse = await fetch('/api/products/verify-size', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          productId: product.id,
          size: formData.size
        }),
      });
      
      const verifySizeResult = await verifySizeResponse.json();
      console.log('Size verification result:', verifySizeResult);
      
      if (!verifySizeResult.success) {
        throw new Error(verifySizeResult.error || 'المنتج غير متوفر حالياً بهذا المقاس. يرجى اختيار مقاس آخر.');
      }
      
      // Prepare order data
      const orderPayload = {
        customer: {
          name: formData.fullName,
          phone: formData.phone,
          phone2: formData.phone2 || undefined,
          address: formData.address,
          city: formData.governorate,
          postalCode: '',
          country: 'Egypt'
        },
        items: [
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0],
            size: formData.size,
            quantity: 1
          }
        ],
        subtotal: product.price,
        shipping: shipping,
        total: product.price + shipping,
        paymentMethod: 'cash'  // Only cash on delivery is available
      };
      
      // Send order to API
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setOrderSuccess(true);
        // Reset form data on success
        setFormData({
          fullName: '',
          phone: '',
          phone2: '',
          governorate: '',
          address: '',
          size: '',
        });
      } else {
        setOrderError(data.error || 'حدث خطأ أثناء تسجيل الطلب. حاول مرة أخرى.');
      }
    } catch (error: any) {
      console.error('Error submitting order:', error);
      setOrderError(error.message || 'حدث خطأ أثناء تسجيل الطلب. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // If there are no available sizes, don't show the form
  if (availableSizes.length === 0) {
    return (
      <div className="mt-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-center">عذراً، المنتج غير متوفر حالياً. يرجى التحقق لاحقاً.</p>
        </div>
      </div>
    );
  }
  
  // If order has been submitted successfully
  if (orderSuccess) {
    return (
      <div className="mt-6 animate-fade-in">
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-right">
          <h2 className="text-2xl font-bold text-green-800 mb-4">تم تسجيل الطلب بنجاح!</h2>
          <p className="text-lg mb-3">سيصل الطلب خلال يومين إلى ستة أيام من تأكيد الطلب هاتفيًا.</p>
          <p className="text-lg font-medium mb-3">شكراً لاختيارك لاماسيا ستور.</p>
          <button
            onClick={() => {
              setOrderSuccess(false);
              setShowForm(false);
            }}
            className="mt-4 bg-navy text-white px-6 py-2 rounded-md hover:bg-navy/90 transition"
          >
            العودة للمنتج
          </button>
        </div>
      </div>
    );
  }

  // Display initial Buy Now button if form not shown yet
  if (!showForm) {
    return (
      <div className="mt-6">
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-maroon text-white text-xl font-bold py-3 px-4 rounded-md hover:bg-maroon/90 transition"
          dir="rtl"
        >
          اشتري الآن
        </button>
      </div>
    );
  }

  // Show order form
  return (
    <div className="mt-6">
      <div className="bg-white shadow-lg rounded-lg p-6 border border-gray-200 animate-fade-in">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => setShowForm(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-xl font-bold text-navy" dir="rtl">طلب المنتج</h2>
        </div>
        
        {orderError && (
          <StatusMessage
            type="error"
            message={orderError}
            onClose={() => setOrderError(null)}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
          <div>
            <label htmlFor="fullName" className="block font-medium mb-1">
              الاسم الكامل *
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="أدخل الاسم الكامل"
              required
            />
            {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block font-medium mb-1">
              رقم الهاتف الأساسي *
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="أدخل رقم الهاتف"
              dir="ltr"
              required
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="phone2" className="block font-medium mb-1">
              رقم هاتف ثانوي (اختياري)
            </label>
            <input
              type="tel"
              id="phone2"
              name="phone2"
              value={formData.phone2}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${errors.phone2 ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="أدخل رقم هاتف إضافي"
              dir="ltr"
            />
            {errors.phone2 && <p className="text-red-500 text-sm mt-1">{errors.phone2}</p>}
          </div>

          <div>
            <label htmlFor="governorate" className="block font-medium mb-1">
              المحافظة *
            </label>
            <select
              id="governorate"
              name="governorate"
              value={formData.governorate}
              onChange={handleGovernorateChange}
              className={`w-full p-2 border rounded-md ${errors.governorate ? 'border-red-500' : 'border-gray-300'}`}
              required
            >
              <option value="">اختر المحافظة</option>
              {EGYPT_GOVERNORATES.map((gov) => (
                <option key={gov} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
            {errors.governorate && <p className="text-red-500 text-sm mt-1">{errors.governorate}</p>}
            {formData.governorate && (
              <p className="text-navy text-sm mt-1">
                تكلفة الشحن: {shipping === 0 ? 'مجاني' : formatCurrency(shipping)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="address" className="block font-medium mb-1">
              العنوان التفصيلي *
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={3}
              className={`w-full p-2 border rounded-md ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="أدخل العنوان بالتفصيل"
              required
            />
            {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="size" className="block font-medium mb-1">
              المقاس *
            </label>
            <select
              id="size"
              name="size"
              value={formData.size}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${errors.size ? 'border-red-500' : 'border-gray-300'}`}
              required
            >
              <option value="">اختر المقاس</option>
              {availableSizes.map((size) => (
                <option key={size} value={size}>
                  {size} ({product.sizesStock[size]} في المخزون)
                </option>
              ))}
            </select>
            {errors.size && <p className="text-red-500 text-sm mt-1">{errors.size}</p>}
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800 mt-4">
            <div className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p>
                <span className="font-bold">الدفع عند الاستلام فقط.</span> سيتم التواصل معك هاتفياً لتأكيد الطلب.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex justify-between text-lg font-medium mb-2">
              <span>سعر المنتج:</span>
              <span>{formatCurrency(product.price)}</span>
            </div>
            <div className="flex justify-between text-lg font-medium mb-2">
              <span>تكلفة الشحن:</span>
              <span>{formatCurrency(shipping)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold border-t border-gray-200 pt-2 mt-2">
              <span>الإجمالي:</span>
              <span>{formatCurrency(product.price + shipping)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full bg-navy text-white text-xl font-bold py-3 px-4 rounded-md transition ${
              isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-navy/90'
            }`}
          >
            {isSubmitting ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DirectOrderForm; 