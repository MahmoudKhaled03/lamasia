"use client";

import { useState, useEffect } from 'react';
import { EGYPT_GOVERNORATES } from '@/lib/data';
import AdminLayout from '@/components/AdminLayout';
import StatusMessage from '@/components/StatusMessage';

export default function ShippingManagementPage() {
  const [shippingCosts, setShippingCosts] = useState<{ [key: string]: number | null }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Load shipping costs on mount
  useEffect(() => {
    loadShippingCosts();
  }, []);

  async function loadShippingCosts() {
    try {
      const response = await fetch('/api/shipping');
      const data = await response.json();
      if (data.success) {
        // Initialize any missing governorates with default costs
        const costs = { ...data.data };
        EGYPT_GOVERNORATES.forEach(gov => {
          if (!(gov in costs)) {
            costs[gov] = 0;
          }
        });
        setShippingCosts(costs);
      } else {
        setStatus({ type: 'error', message: 'Failed to load shipping costs' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Error loading shipping costs' });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setStatus(null);
    try {
      const response = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shippingCosts),
      });
      const data = await response.json();
      if (data.success) {
        setStatus({ type: 'success', message: 'تم تحديث تكاليف الشحن بنجاح' });
      } else {
        setStatus({ type: 'error', message: data.error || 'Failed to update shipping costs' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Error updating shipping costs' });
    } finally {
      setIsSaving(false);
    }
  }

  function handleCostChange(governorate: string, value: string) {
    const numValue = value === '' ? null : Number(value);
    setShippingCosts(prev => ({
      ...prev,
      [governorate]: numValue,
    }));
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-4">Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">إدارة تكاليف الشحن</h1>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`bg-navy text-white px-4 py-2 rounded-md ${
              isSaving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-navy/90'
            }`}
          >
            {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>

        {status && (
          <div className="mb-4">
            <StatusMessage type={status.type} message={status.message} />
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <p className="text-gray-600">
              قم بتعيين تكاليف الشحن لكل محافظة. اكتب 0 للشحن المجاني.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {EGYPT_GOVERNORATES.map(governorate => (
              <div key={governorate} className="p-4 border rounded-md">
                <label className="block mb-2 font-medium">{governorate}</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={shippingCosts[governorate] === null ? '' : shippingCosts[governorate]}
                    onChange={(e) => handleCostChange(governorate, e.target.value)}
                    className="w-full p-2 border rounded-md"
                    placeholder="أدخل تكلفة الشحن"
                  />
                  {(shippingCosts[governorate] === 0 || shippingCosts[governorate] === null) && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-green-600 font-medium">
                      مجاني
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
} 