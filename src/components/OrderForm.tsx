"use client";

import { useState } from "react";
import { EGYPT_GOVERNORATES } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";
import { shippingService } from "@/lib/shippingService";
import React from "react";

interface OrderFormProps {
  product: {
    id: string;
    name: string;
    price: number;
    sizes: string[];
  };
}

interface FormState {
  name: string;
  phone1: string;
  phone2: string;
  governorate: string;
  address: string;
  size: string;
}

interface ErrorState {
  phone1?: string;
  phone2?: string;
  submit?: string;
}

const initialForm: FormState = {
  name: "",
  phone1: "",
  phone2: "",
  governorate: "",
  address: "",
  size: "",
};

export default function OrderForm({ product }: OrderFormProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<ErrorState>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [shipping, setShipping] = useState(0);

  // Update shipping cost when governorate changes
  async function handleGovernorateChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const gov = e.target.value;
    setForm({ ...form, governorate: gov });
    const cost = await shippingService.getShippingCost(gov);
    setShipping(cost);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function validate(): ErrorState {
    const errs: ErrorState = {};
    if (form.phone1 && !/^\d{7,15}$/.test(form.phone1)) {
      errs.phone1 = "رقم الهاتف يجب أن يكون أرقام فقط";
    }
    if (form.phone2 && !/^\d{7,15}$/.test(form.phone2)) {
      errs.phone2 = "رقم الهاتف يجب أن يكون أرقام فقط";
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{
            productId: product.id,
            name: product.name,
            price: product.price,
            size: form.size,
            quantity: 1
          }],
          customerName: form.name || 'N/A',
          phone1: form.phone1 || 'N/A',
          phone2: form.phone2 || '',
          address: form.address || 'N/A',
          city: form.governorate || 'N/A',
          country: 'Egypt',
          subtotal: product.price,
          shipping: shipping,
          total: product.price + shipping
        }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        setErrors({ submit: "حدث خطأ أثناء تسجيل الطلب. حاول مرة أخرى." });
      }
    } catch {
      setErrors({ submit: "حدث خطأ أثناء تسجيل الطلب. حاول مرة أخرى." });
    } finally {
      setSubmitting(false);
    }
  }

  // Modal/expand effect
  return (
    <div className="mt-6">
      {!showForm && !submitted && (
        <button
          className="w-full bg-maroon text-white font-bold py-3 rounded-lg text-xl hover:bg-maroon/90 transition"
          onClick={() => setShowForm(true)}
        >
          أشتري الآن
        </button>
      )}
      {showForm && !submitted && (
        <div className="animate-fade-in-up bg-white shadow-xl rounded-lg p-6 mt-4 max-w-lg mx-auto border border-gray-200">
          <h2 className="text-xl font-bold text-navy mb-4 text-center">بيانات الطلب</h2>
          {errors.submit && (
            <div className="bg-red-100 text-red-700 p-2 rounded mb-2 text-center">{errors.submit}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1 font-medium">الاسم الكامل</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="اختياري"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">رقم الهاتف الأساسي</label>
              <input
                type="text"
                name="phone1"
                value={form.phone1}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="اختياري"
              />
              {errors.phone1 && <div className="text-red-600 text-sm mt-1">{errors.phone1}</div>}
            </div>
            <div>
              <label className="block mb-1 font-medium">رقم هاتف إضافي (اختياري)</label>
              <input
                type="text"
                name="phone2"
                value={form.phone2}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="اختياري"
              />
              {errors.phone2 && <div className="text-red-600 text-sm mt-1">{errors.phone2}</div>}
            </div>
            <div>
              <label className="block mb-1 font-medium">المحافظة</label>
              <select
                name="governorate"
                value={form.governorate}
                onChange={handleGovernorateChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="">اختر المحافظة (اختياري)</option>
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>{gov}</option>
                ))}
              </select>
              {form.governorate && (
                <div className="text-sm text-navy mt-1">
                  تكلفة الشحن: {shipping === 0 ? 'مجاني' : formatCurrency(shipping)}
                </div>
              )}
            </div>
            <div>
              <label className="block mb-1 font-medium">العنوان التفصيلي</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
                rows={2}
                placeholder="اختياري"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">المقاس</label>
              <select
                name="size"
                value={form.size}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="">اختر المقاس (اختياري)</option>
                {product.sizes.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-yellow-900 text-center text-sm">
              <span className="font-bold">الدفع عند الاستلام فقط.</span> سيتم تحصيل قيمة الطلب عند التسليم.
            </div>
            <button
              type="submit"
              className="w-full bg-navy text-white font-bold py-3 rounded-lg text-lg hover:bg-navy/90 transition"
              disabled={submitting}
            >
              {submitting ? "جاري الإرسال..." : "تأكيد الطلب"}
            </button>
          </form>
        </div>
      )}
      {submitted && (
        <div className="animate-fade-in-up bg-green-50 border border-green-200 rounded-lg p-8 mt-4 max-w-lg mx-auto text-center">
          <h2 className="text-2xl font-bold text-green-800 mb-4">تم تسجيل الطلب بنجاح</h2>
          <p className="text-lg mb-2">سيتم التواصل معك هاتفياً لتأكيد الطلب</p>
          <p className="text-lg mb-2">مدة وصول الطلب من يومين إلى ستة أيام</p>
          <p className="text-lg font-semibold mt-4">شكراً لاختيارك La Masia Store</p>
        </div>
      )}
    </div>
  );
} 